import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { spacing, usePlatformTokens } from '@/shared/theme';

import { BackButton } from './BackButton';

type ViewInstance = ComponentRef<typeof View>;
type ScrollViewInstance = ComponentRef<typeof ScrollView>;

/** Space kept between the focused field and the top / bottom edges of the visible area. */
const FOCUS_MARGIN = spacing.xxxl;

interface FormScrollContextValue {
  /** Scrolls so the focused input is visible above the keyboard. */
  revealFocusedInput: () => void;
  /** Registers the area (main button) to keep visible together with the focused input. */
  setSubmitArea: (view: ViewInstance | null) => void;
}

const FormScrollContext = createContext<FormScrollContextValue | null>(null);

/** Used by Field (and custom inputs): keeps the focused input visible. No-op outside a FormScreen. */
export function useRevealFocusedInput(): () => void {
  const context = useContext(FormScrollContext);
  return context?.revealFocusedInput ?? noop;
}

function noop() {}

/**
 * Focused native input, if the platform can tell. react-native-web has no `currentlyFocusedInput`
 * (calling it crashed every focus on web): there the browser scrolls to the focused field itself.
 */
function focusedInput() {
  const state: Partial<typeof TextInput.State> = TextInput.State;
  return typeof state.currentlyFocusedInput === 'function' ? state.currentlyFocusedInput() : undefined;
}

/**
 * Wraps the main button when it sits inside the scrolling content (not in the footer):
 * when a field gets focus, the screen scrolls so both the field and this button stay above the keyboard.
 */
export function FormSubmitArea({ children }: { children: ReactNode }) {
  const context = useContext(FormScrollContext);
  const setSubmitArea = context?.setSubmitArea;
  const ref = useRef<ViewInstance>(null);
  useEffect(() => {
    if (!setSubmitArea) return undefined;
    setSubmitArea(ref.current);
    return () => setSubmitArea(null);
  }, [setSubmitArea]);
  return (
    <View ref={ref} collapsable={false} style={styles.submitArea}>
      {children}
    </View>
  );
}

export interface FormScreenProps {
  children: ReactNode;
  /** Back arrow (iOS: chevron + "Back"). */
  onBack?: () => void;
  /** Right side of the top bar (e.g. "Step 2 of 5"). */
  headerAccessory?: ReactNode;
  /** Pinned under the content and above the keyboard: the main button. */
  footer?: ReactNode;
}

/**
 * Screen for forms. The keyboard never hides the focused field or the footer button:
 * the content shrinks above the keyboard (KeyboardAvoidingView) and scrolls to the focused input.
 */
export function FormScreen({ children, onBack, headerAccessory, footer }: FormScreenProps) {
  const tokens = usePlatformTokens();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const contentRef = useRef<ViewInstance>(null);
  const scrollY = useRef(0);
  const viewportHeight = useRef(0);
  const submitArea = useRef<ViewInstance | null>(null);

  const scrollToShow = useCallback((top: number, bottom: number) => {
    const visibleTop = scrollY.current;
    const visibleBottom = visibleTop + viewportHeight.current;
    if (top - FOCUS_MARGIN < visibleTop) {
      scrollRef.current?.scrollTo({ y: Math.max(0, top - FOCUS_MARGIN), animated: true });
    } else if (bottom + FOCUS_MARGIN > visibleBottom) {
      // Never scroll the field itself out of view, even if the button cannot fit too.
      const y = Math.min(top - FOCUS_MARGIN, bottom + FOCUS_MARGIN - viewportHeight.current);
      scrollRef.current?.scrollTo({ y: Math.max(0, y), animated: true });
    }
  }, []);

  const revealFocusedInput = useCallback(() => {
    const input = focusedInput();
    const content = contentRef.current;
    if (!input || !content || typeof input.measureLayout !== 'function') return;
    input.measureLayout(content, (_x, inputTop, _width, inputHeight) => {
      const inputBottom = inputTop + inputHeight;
      const area = submitArea.current;
      if (!area) {
        scrollToShow(inputTop, inputBottom);
        return;
      }
      area.measureLayout(
        content,
        (_ax, areaTop, _aw, areaHeight) => scrollToShow(inputTop, Math.max(inputBottom, areaTop + areaHeight)),
        () => scrollToShow(inputTop, inputBottom),
      );
    });
  }, [scrollToShow]);

  const setSubmitArea = useCallback((view: ViewInstance | null) => {
    submitArea.current = view;
  }, []);

  useEffect(() => {
    // After the keyboard opened, the visible area is smaller: check the focused field again.
    const subscription = Keyboard.addListener('keyboardDidShow', () => requestAnimationFrame(revealFocusedInput));
    return () => subscription.remove();
  }, [revealFocusedInput]);

  const context = useMemo(() => ({ revealFocusedInput, setSubmitArea }), [revealFocusedInput, setSubmitArea]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y;
  };
  const onLayout = (event: LayoutChangeEvent) => {
    viewportHeight.current = event.nativeEvent.layout.height;
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: tokens.background }]} edges={['top', 'bottom']}>
      {onBack || headerAccessory ? (
        <View style={styles.bar}>
          {onBack ? <BackButton onPress={onBack} /> : <View />}
          {headerAccessory}
        </View>
      ) : null}
      {/* "padding" on both platforms (Expo keyboard guide): Android apps are edge-to-edge, the window
          no longer resizes for the keyboard; "height" made the form unusable on Android. */}
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <FormScrollContext.Provider value={context}>
          <ScrollView
            ref={scrollRef}
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            onScroll={onScroll}
            scrollEventThrottle={32}
            onLayout={onLayout}
          >
            <View ref={contentRef} style={styles.content} collapsable={false}>
              {children}
            </View>
          </ScrollView>
        </FormScrollContext.Provider>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  bar: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  scrollContent: { flexGrow: 1 },
  content: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  submitArea: { gap: spacing.md },
  footer: {
    gap: spacing.md,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
});
