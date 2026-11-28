import { useEffect, useState, type ReactNode } from 'react';
import { useStore } from '../app/store';
import { chime, hasInteracted, hasRecording, playCue, type PlayOutcome } from '../audio/audio';
import { Icon } from '../ui/icons';
import { PillButton } from '../ui/Buttons';
import type { HelpLevel } from '../engine/state';

export type OptionValue = string | number;

/**
 * Store svarvalg. Feil valg blir dempet etter forsøket. Ved «gjort sammen»
 * lyser riktig svar. Tilgjengelighetsteksten beskriver valget uten å røpe fasit.
 */
export function ChoiceGrid({
  options,
  correct,
  render,
  describe,
  onPick,
  help,
  solved,
  hideOne,
  size = 'l',
}: {
  options: OptionValue[];
  correct: OptionValue;
  render: (v: OptionValue) => ReactNode;
  describe: (v: OptionValue) => string;
  onPick: (correct: boolean, v: OptionValue) => void;
  help: HelpLevel;
  solved: boolean;
  /** Ved hint kan ett feil valg tas bort. */
  hideOne?: boolean;
  size?: 'm' | 'l' | 'xl';
}) {
  const [wrong, setWrong] = useState<OptionValue[]>([]);
  const [picked, setPicked] = useState<OptionValue | null>(null);
  const removable = options.find((o) => o !== correct && !wrong.includes(o));
  useEffect(() => {
    setWrong([]);
    setPicked(null);
  }, [options.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`choices size-${size} n-${options.length}`} role="group" aria-label="Svaralternativer">
      {options.map((o) => {
        const isWrong = wrong.includes(o);
        const hidden = hideOne && help >= 1 && o === removable && !solved && options.length > 2;
        const glow = help >= 3 && o === correct && !solved;
        const isRight = solved && o === correct;
        return (
          <button
            key={String(o)}
            type="button"
            className={`choice ${isWrong ? 'is-wrong' : ''} ${glow ? 'is-guided' : ''} ${isRight ? 'is-right' : ''} ${picked === o && !isRight && !isWrong ? 'is-picked' : ''}`}
            aria-label={describe(o)}
            disabled={solved || isWrong || hidden}
            style={hidden ? { visibility: 'hidden' } : undefined}
            onClick={() => {
              setPicked(o);
              const ok = o === correct;
              if (!ok) {
                setWrong((w) => [...w, o]);
                chime('prøv');
              } else chime('riktig');
              onPick(ok, o);
            }}
          >
            {render(o)}
          </button>
        );
      })}
    </div>
  );
}

/** Høyttalerknapp for selve stimuluset (lyden, ordet). Spiller ved start om nettleseren lar oss. */
export function StimulusButton({
  cueId,
  label,
  autoplay = true,
  onOutcome,
  big = true,
}: {
  cueId: string;
  label: string;
  autoplay?: boolean;
  onOutcome?: (o: PlayOutcome) => void;
  big?: boolean;
}) {
  const { cues } = useStore();
  const [playing, setPlaying] = useState(false);
  const play = async () => {
    setPlaying(true);
    const o = await playCue(cues.get(cueId));
    setPlaying(false);
    onOutcome?.(o);
  };
  // Spilles automatisk først når instruksjonen er lest ferdig, så lydene ikke kolliderer.
  useEffect(() => {
    if (!autoplay || !hasInteracted()) return;
    let fired = false;
    const on = () => {
      if (fired) return;
      fired = true;
      setTimeout(play, 250);
    };
    window.addEventListener('noella:instruksjon-ferdig', on);
    return () => window.removeEventListener('noella:instruksjon-ferdig', on);
  }, [cueId]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <button type="button" className={`stimulus-btn ${big ? 'big' : ''} ${playing ? 'is-playing' : ''}`} aria-label={label} onClick={play}>
      <Icon name="høyttaler" size={big ? 56 : 34} />
      <span className="ripple" aria-hidden="true" />
    </button>
  );
}

/**
 * Når et opptak mangler, sier en voksen lyden. Varianten er tydelig merket,
 * og appen later ikke som den har spilt noe.
 */
export function AdultAssist({ what, say, how, onDone }: { what: 'lyd' | 'ord' | 'setning'; say: string; how?: string; onDone: () => void }) {
  return (
    <div className="adult-assist" role="note" aria-label="Voksenassistert oppgave">
      <div className="adult-badge">
        <Icon name="hånd" size={26} /> Voksen hjelper
      </div>
      <p className="adult-text">
        Opptaket av denne {what === 'lyd' ? 'lyden' : what === 'ord' ? 'ordet' : 'setningen'} mangler. Si {what === 'lyd' ? 'lyden' : what === 'ord' ? 'ordet' : 'setningen'}{' '}
        <strong>«{say}»</strong> høyt for barnet.
      </p>
      {how && <p className="adult-how">{how}</p>}
      <PillButton tone="cream" onClick={onDone}>
        Sagt. Vis valgene
      </PillButton>
    </div>
  );
}

/** Bruker stimuluset fra registeret og viser voksenvarianten når det trengs. */
export function useStimulus(cueId: string | undefined) {
  const { cues, recordingsVersion } = useStore();
  const cue = cueId ? cues.get(cueId) : undefined;
  const [adultDone, setAdultDone] = useState(false);
  const [canSpeak, setCanSpeak] = useState(() => typeof speechSynthesis !== 'undefined' && speechSynthesis.getVoices().some((v) => /^(nb|no|nn)/i.test(v.lang)));
  useEffect(() => {
    setAdultDone(false);
  }, [cueId]);
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return;
    const on = () => setCanSpeak(speechSynthesis.getVoices().some((v) => /^(nb|no|nn)/i.test(v.lang)));
    speechSynthesis.addEventListener?.('voiceschanged', on);
    return () => speechSynthesis.removeEventListener?.('voiceschanged', on);
  }, []);
  void recordingsVersion;
  const recorded = cue ? hasRecordingSafe(cue.id) : false;
  const playable = Boolean(cue) && (recorded || (cue!.ttsAllowed && canSpeak));
  return { cue, recorded, playable, needsAdult: Boolean(cue) && !playable && !adultDone, adultDone, setAdultDone };
}

function hasRecordingSafe(id: string) {
  try {
    return hasRecording(id);
  } catch {
    return false;
  }
}

/** Knapp som viser valgene først når barnet er klart (ordlesing og lapper). */
export function ReadyButton({ onReady, children = 'Klar' }: { onReady: () => void; children?: ReactNode }) {
  return (
    <PillButton tone="green" className="ready-btn" onClick={onReady}>
      <Icon name="øye" size={30} />
      {children}
    </PillButton>
  );
}
