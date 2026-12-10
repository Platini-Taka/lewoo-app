import { describe, expect, it } from '@jest/globals';

import { setMockScenario } from '@/mocks/testing';

import { accessRepository } from '../repository';

describe('access repository', () => {
  it('normal: Maman (admin), Papa (parent), Tante Mireille (viewer)', async () => {
    setMockScenario('normal');
    const members = await accessRepository.getMembers();
    expect(members.map((member) => [member.name, member.role])).toEqual([
      ['Maman', 'admin'],
      ['Papa', 'parent'],
      ['Tante Mireille', 'viewer'],
    ]);
    expect(members[2].rights.receiveAlerts).toBe('sos_only');
  });

  it('an invited adult stays "invited" with a masked number', async () => {
    setMockScenario('normal');
    const invited = await accessRepository.inviteMember({ name: 'Grand-père', phone: '600009900', role: 'viewer', watchIds: ['watch-nathan'] });
    expect(invited).toMatchObject({ status: 'invited', role: 'viewer', phoneMasked: '+237 6•• •• 99 00' });
  });

  it('error: fails with a network error', async () => {
    setMockScenario('error');
    await expect(accessRepository.getMembers()).rejects.toMatchObject({ code: 'network' });
  });
});
