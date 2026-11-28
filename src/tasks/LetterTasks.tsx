import { useEffect } from 'react';
import type { TaskProps } from './types';
import { AdultAssist, ChoiceGrid, StimulusButton, useStimulus } from './common';
import { GlyphText } from '../writing/Glyph';
import { WordPicture } from '../art/pictures';
import { hasPicture } from '../art/wordPictureList';
import { caseAnswer } from '../content/keys';
import { phonemeGuide } from '../audio/audio';
import { C } from '../art/palette';

const letterLabel = (v: string | number) => `Bokstaven ${v}`;
const renderLetter = (v: string | number) => <GlyphText text={String(v)} height="72%" label="" weight={10} />;

/** Lyden og ordet spilles som del av oppgaven. Mangler opptaket, hjelper en voksen. */
type StimulusState = ReturnType<typeof useStimulus>;

function Stimulus({ st, cueId, kind, say, how, markAdult, label }: { st: StimulusState; cueId: string; kind: 'lyd' | 'ord'; say: string; how?: string; markAdult: () => void; label: string }) {
  useEffect(() => {
    if (st.adultDone) markAdult();
  }, [st.adultDone]); // eslint-disable-line react-hooks/exhaustive-deps
  if (st.needsAdult) return <AdultAssist what={kind} say={say} how={how} onDone={() => st.setAdultDone(true)} />;
  if (st.adultDone) {
    return (
      <div className="adult-repeat">
        <span className="adult-badge small">Voksen sier «{say}»</span>
      </div>
    );
  }
  return <StimulusButton cueId={cueId} label={label} />;
}



export function SoundTask({ task, help, respond, solved, markAdult }: TaskProps) {
  const p = task.params;
  const cueId = task.audio?.stimulusCueId ?? `lyd-${p.letter}`;
  const g = phonemeGuide(p.letter!);
  const st = useStimulus(cueId);
  const gated = st.needsAdult;
  return (
    <div className="task-body letter-task">
      <Stimulus st={st} cueId={cueId} kind="lyd" say={g.say} how={p.contextWord ? `${g.how} Lyden slik den høres i «${p.contextWord}».` : g.how} markAdult={markAdult} label="Hør lyden" />
      {!gated && (
        <ChoiceGrid options={p.options!} correct={p.letter!} render={renderLetter} describe={letterLabel} onPick={(ok) => respond(ok)} help={help} solved={solved} hideOne />
      )}
    </div>
  );
}

export function FirstSoundTask({ task, help, respond, solved, markAdult }: TaskProps) {
  const p = task.params;
  const cueId = task.audio?.stimulusCueId ?? `ord-${p.word}`;
  const st = useStimulus(cueId);
  const gated = st.needsAdult;
  return (
    <div className="task-body letter-task">
      <div className="stimulus-row">
        {hasPicture(p.word!) && <WordPicture word={p.word!} size={150} label={`Bilde av ${p.word}`} />}
        <Stimulus st={st} cueId={cueId} kind="ord" say={p.word!} markAdult={markAdult} label="Hør ordet" />
      </div>
      {!gated && (
        <ChoiceGrid options={p.options!} correct={p.letter!} render={renderLetter} describe={letterLabel} onPick={(ok) => respond(ok)} help={help} solved={solved} hideOne />
      )}
    </div>
  );
}

export function VisTask({ task, help, respond, solved }: TaskProps) {
  const p = task.params;
  return (
    <div className="task-body letter-task">
      <div className={`model-card ${help >= 1 ? 'is-hinted' : ''}`}>
        <GlyphText text={p.letter!} height={150} color={C.blue} label={`Denne bokstaven: ${p.letter}`} weight={10} />
      </div>
      <ChoiceGrid options={p.options!} correct={p.letter!} render={renderLetter} describe={letterLabel} onPick={(ok) => respond(ok)} help={help} solved={solved} hideOne />
    </div>
  );
}

export function CaseTask({ task, help, respond, solved }: TaskProps) {
  const p = task.params;
  const answer = caseAnswer(p.model!);
  const upper = answer !== answer.toLocaleLowerCase('nb-NO');
  return (
    <div className="task-body letter-task">
      <div className={`model-card ${help >= 1 ? 'is-hinted' : ''}`}>
        <GlyphText text={p.model!} height={150} color={C.blue} label={`Bokstaven ${p.model}`} weight={10} />
        <svg className="case-arrow" viewBox="0 0 90 44" width="90" aria-hidden="true">
          <path d="M8,22 H52 M42,12 L54,22 L42,32" fill="none" stroke={C.line} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {upper ? <rect x="62" y="6" width="24" height="32" rx="5" fill={C.coral} /> : <rect x="66" y="22" width="16" height="16" rx="4" fill={C.coral} />}
        </svg>
      </div>
      <ChoiceGrid options={p.options!} correct={answer} render={renderLetter} describe={letterLabel} onPick={(ok) => respond(ok)} help={help} solved={solved} hideOne />
    </div>
  );
}

export function GapTask({ task, help, respond, solved, markAdult }: TaskProps) {
  const p = task.params;
  const cueId = task.audio?.stimulusCueId ?? `ord-${p.word}`;
  const st = useStimulus(cueId);
  const gated = st.needsAdult;
  const pattern = p.pattern!;
  return (
    <div className="task-body letter-task">
      <div className="stimulus-row">
        {hasPicture(p.word!) && <WordPicture word={p.word!} size={130} label={`Bilde av ${p.word}`} />}
        <Stimulus st={st} cueId={cueId} kind="ord" say={p.word!} markAdult={markAdult} label="Hør ordet" />
      </div>
      <div className="gap-word" aria-label={`Ordet med en tom plass: ${pattern.replace('_', ' tom plass ')}`} role="img">
        {[...pattern].map((ch, i) =>
          ch === '_' ? (
            <span key={i} className={`gap-slot ${solved ? 'is-filled' : ''}`}>
              {solved && <GlyphText text={p.letter!} height={96} color={C.coral} label="" weight={10} />}
            </span>
          ) : (
            <GlyphText key={i} text={ch} height={96} label="" weight={10} />
          ),
        )}
      </div>
      {!gated && (
        <ChoiceGrid options={p.options!} correct={p.letter!} render={renderLetter} describe={letterLabel} onPick={(ok) => respond(ok)} help={help} solved={solved} hideOne size="m" />
      )}
    </div>
  );
}

export function ChooseTask({ task, help, respond, solved }: TaskProps) {
  const p = task.params;
  return (
    <div className="task-body letter-task">
      <div className="envelope" aria-hidden="true">
        <svg viewBox="0 0 200 120" width="220">
          <rect x="6" y="6" width="188" height="108" rx="10" fill={C.cream} stroke={C.line} strokeWidth="4" />
          <path d="M6,12 L100,70 L194,12" fill="none" stroke={C.line} strokeWidth="4" strokeLinejoin="round" />
          <rect x="150" y="18" width="30" height="34" rx="3" fill={C.coral} stroke={C.line} strokeWidth="3" />
        </svg>
      </div>
      <ChoiceGrid
        options={p.options!}
        correct={p.answer as string}
        render={(v) => <GlyphText text={String(v)} height="62%" label="" weight={9} />}
        describe={(v) => `Navnet ${v}`}
        onPick={(ok) => respond(ok)}
        help={help}
        solved={solved}
        size="m"
      />
    </div>
  );
}
