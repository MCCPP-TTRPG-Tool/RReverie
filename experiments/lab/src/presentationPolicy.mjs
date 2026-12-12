// E04 TF06 — presentation and accessibility policy mock.
// This is a reference policy/contract only. No graphical reader, live timed
// presentation, background adapter or assistive-technology claim is made.
// Actual UI, layout, contrast and screen-reader assessment remain NOT RUN.
export const PRESENTATION_POLICY = {
  defaultSurface: 'semantic-plain-text',
  neutralFirst: true,
  autoplay: false,
  motionRequired: false,
  timedContentMandatory: false,
  fullTextIndependentOfTiming: true,
  perWordLiveAnnouncementByDefault: false,
  colorOnlyCriticalMeaning: false,
  independentControls: [
    'pause', 'resume', 'step-forward', 'step-backward', 'rewind',
    'rate', 'stop', 'full-text',
  ],
  assessment: {
    actualUi: 'NOT RUN',
    actualLayout320CssPxAnd200Percent: 'NOT RUN',
    actualContrastAgainstFinalComposite: 'NOT RUN',
    actualScreenReader: 'NOT RUN',
    humanFacingTimedPresentation: 'NOT RUN',
    tf09VoluntaryUsability: 'NOT RUN',
  },
};

export function plainTextRepresentation(source) {
  if (!source || typeof source.text !== 'string') throw new Error('plainTextRepresentation: a SourceDocument is required');
  return source.text;
}

export function neutralFallback(reader) {
  return {
    surface: 'semantic-plain-text',
    text: reader.fullText(),
    sourceSha256: reader.source.sha256,
    timedStateUsed: false,
    note: 'Full original text remains available independently of timed transport.',
  };
}

export function controlContract() {
  return PRESENTATION_POLICY.independentControls.map((name) => ({ name, independent: true, labelled: true }));
}

export function accessibilityStatus() {
  return {
    ...PRESENTATION_POLICY.assessment,
    referencePolicyOnly: true,
    note: 'A numeric/state check is not WCAG conformance, text legibility, screen-reader interoperability, human comfort or comprehension evidence.',
  };
}
