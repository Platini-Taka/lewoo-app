import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { AppAccessView } from '../components/AppAccessView';
import { InvitationView } from '../components/InvitationView';
import { InviteMemberView } from '../components/InviteMemberView';
import { accessRepository } from '../repository';

describe('access repository, lot B', () => {
  it('removes an adult; the admin cannot be removed', async () => {
    setMockScenario('normal');
    const members = await accessRepository.getMembers();
    const papa = members.find((member) => member.name === 'Papa');
    const maman = members.find((member) => member.name === 'Maman');
    await accessRepository.removeMember(papa?.id ?? '');
    expect((await accessRepository.getMembers()).map((member) => member.name)).toEqual(['Maman', 'Tante Mireille']);
    await expect(accessRepository.removeMember(maman?.id ?? '')).rejects.toMatchObject({ code: 'invalid_input' });
  });

  it('transfers the admin role: the former admin becomes parent', async () => {
    setMockScenario('normal');
    const papa = (await accessRepository.getMembers()).find((member) => member.name === 'Papa');
    const members = await accessRepository.transferAdmin(papa?.id ?? '');
    expect(members.map((member) => [member.name, member.role])).toEqual([
      ['Maman', 'parent'],
      ['Papa', 'admin'],
      ['Tante Mireille', 'viewer'],
    ]);
    await expect(accessRepository.transferAdmin(papa?.id ?? '')).rejects.toMatchObject({ code: 'unauthorized' });
  });

  it('invitation: found by token, answered once, unknown token not found', async () => {
    setMockScenario('normal');
    await expect(accessRepository.getInvitation('demo-invitation')).resolves.toMatchObject({
      inviterName: 'Aïcha',
      childNames: ['Nathan'],
      status: 'pending',
    });
    await expect(accessRepository.respondToInvitation('demo-invitation', true)).resolves.toMatchObject({ status: 'accepted' });
    await expect(accessRepository.respondToInvitation('demo-invitation', false)).rejects.toMatchObject({ code: 'invalid_input' });
    await expect(accessRepository.getInvitation('nope')).rejects.toMatchObject({ code: 'not_found' });
  });
});

describe('InviteMemberView', () => {
  it('role descriptions, children all selected, sent with the chosen children', async () => {
    setMockScenario('normal');
    const onSent = jest.fn();
    await renderWithProviders(<InviteMemberView onBack={jest.fn()} onSent={onSent} />);
    await fireEvent.changeText(await screen.findByLabelText('Prénom'), 'Oncle Paul');
    await fireEvent.changeText(screen.getByLabelText('Téléphone, +237'), '600 00 99 00');
    expect(screen.getByText(/Ne peut rien modifier/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'Lecture seule' }));
    expect(screen.getByRole('radio', { name: 'Lecture seule' }).props.accessibilityState).toMatchObject({ checked: true });

    // Untick both children: at least one is required.
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Nathan' }));
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Grâce' }));
    await fireEvent.press(screen.getByRole('button', { name: "Envoyer l'invitation" }));
    expect(await screen.findByText('Choisissez au moins un enfant.')).toBeTruthy();

    await fireEvent.press(screen.getByRole('checkbox', { name: 'Grâce' }));
    await fireEvent.press(screen.getByRole('button', { name: "Envoyer l'invitation" }));
    await waitFor(() => expect(onSent).toHaveBeenCalled());
    const invited = (await accessRepository.getMembers()).find((member) => member.name === 'Oncle Paul');
    expect(invited).toMatchObject({ status: 'invited', role: 'viewer', watchIds: ['watch-grace'] });
  });
});

describe('AppAccessView member actions', () => {
  it('the admin removes an adult after confirmation', async () => {
    setMockScenario('normal');
    await renderWithProviders(<AppAccessView onBack={jest.fn()} onInvite={jest.fn()} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Gérer Papa' }));
    expect(screen.getByRole('button', { name: "Transférer le rôle d'administrateur" })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: "Retirer l'accès" }));
    expect(screen.getByText("Retirer l'accès de Papa ?")).toBeTruthy();
    const confirm = screen.getAllByRole('button', { name: "Retirer l'accès" });
    await fireEvent.press(confirm[confirm.length - 1]);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Gérer Papa' })).toBeNull());
  });
});

describe('InvitationView', () => {
  it('two avatars, who invites whom, rights, leave at any time, accept', async () => {
    setMockScenario('normal');
    const onAccepted = jest.fn();
    await renderWithProviders(
      <InvitationView token="demo-invitation" onBack={jest.fn()} onAccepted={onAccepted} onDeclined={jest.fn()} />,
    );
    expect(await screen.findByText('Aïcha vous invite à suivre Nathan')).toBeTruthy();
    expect(screen.getByText('Envoyer des messages à la montre')).toBeTruthy();
    expect(screen.getByText('Vous pourrez quitter le suivi à tout moment.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Accepter' }));
    await waitFor(() => expect(onAccepted).toHaveBeenCalled());
  });

  it('declining asks first', async () => {
    setMockScenario('normal');
    const onDeclined = jest.fn();
    await renderWithProviders(
      <InvitationView token="demo-invitation" onBack={jest.fn()} onAccepted={jest.fn()} onDeclined={onDeclined} />,
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'Refuser' }));
    expect(screen.getByText("Refuser l'invitation ?")).toBeTruthy();
    const buttons = screen.getAllByRole('button', { name: 'Refuser' });
    await fireEvent.press(buttons[buttons.length - 1]);
    await waitFor(() => expect(onDeclined).toHaveBeenCalled());
  });

  it('unknown link: an explanation', async () => {
    setMockScenario('normal');
    await renderWithProviders(<InvitationView token="nope" onBack={jest.fn()} onAccepted={jest.fn()} onDeclined={jest.fn()} />);
    expect(await screen.findByText(/n'existe pas ou a expiré/)).toBeTruthy();
  });
});
