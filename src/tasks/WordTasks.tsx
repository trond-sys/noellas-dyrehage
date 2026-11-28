import { useEffect, useRef, useState } from 'react';
import type { TaskProps } from './types';
import { AdultAssist, ChoiceGrid, ReadyButton, StimulusButton, useStimulus } from './common';
import { Tile } from './drag';
import { GlyphText } from '../writing/Glyph';
import { ActionScene, WordPicture } from '../art/pictures';
import { useStore } from '../app/store';
import { chime, playCue } from '../audio/audio';
import { Icon } from '../ui/icons';
import { PillButton } from '../ui/Buttons';
import { C } from '../art/palette';

/** Ordet på et skilt. Bokstavene lyser opp når fingeren glir under dem. */
function SlideWord({ word, size = 120 }: { word: string; size?: number }) {
  const [lit, setLit] = useState(-1);
  const row = useRef<HTMLDivElement>(null);
  const track = (x: number) => {
    const r = row.current?.getBoundingClientRect();
    if (!r) return;
    const f = (x - r.left) / r.width;
    setLit(Math.max(-1, Math.min(word.length - 1, Math.floor(f * word.length))));
  };
  return (
    <div className="sign-board">
      <div className="slide-word" ref={row} role="img" aria-label={`Ordet på skiltet: ${word.split('').join(' ')}`}>
        {[...word].map((ch, i) => (
          <span key={i} className={`slide-letter ${i <= lit ? 'is-lit' : ''}`}>
            <GlyphText text={ch} height={size} color={i <= lit ? C.coral : C.line} label="" weight={10} />
          </span>
        ))}
      </div>
      <div
        className="slide-track"
        aria-hidden="true"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          track(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons || e.pointerType !== 'mouse') track(e.clientX);
        }}
        onPointerUp={() => setTimeout(() => setLit(-1), 700)}
      >
        <span className="slide-finger">
          <Icon name="hånd" size={34} />
        </span>
      </div>
    </div>
  );
}

function HintAudioButton({ cueId, onUse, label }: { cueId?: string; onUse: () => void; label: string }) {
  const { cues } = useStore();
  if (!cueId) return null;
  return (
    <button
      type="button"
      className="hint-audio"
      aria-label={label}
      title={label}
      onClick={() => {
        onUse();
        void playCue(cues.get(cueId));
      }}
    >
      <Icon name="høyttaler" size={26} />
      <Icon name="hjelp" size={20} />
    </button>
  );
}

export function BlendTask({ task, help, respond, complete, solved, useAnswerAudio, save, saved }: TaskProps) {
  const p = task.params;
  const { cues } = useStore();
  const [ready, setReady] = useState(Boolean((saved as { ready?: boolean })?.ready));
  const answered = useRef(false);
  const afterCue = task.audio?.fullWordCueAfterResponse;

  if (p.responseMode === 'repeat_to_adult') {
    return (
      <div className="task-body word-task">
        <SlideWord word={p.word!} />
        <div className="adult-assist calm" role="note">
          <div className="adult-badge">
            <Icon name="hånd" size={26} /> Les og si høyt
          </div>
          <p className="adult-text">Barnet leser ordet høyt for en voksen. Appen vurderer ikke svaret, og det trengs ingen mikrofon.</p>
          <PillButton
            tone="green"
            onClick={() => {
              void playCue(afterCue ? cues.get(afterCue) : undefined);
              complete();
            }}
          >
            Ferdig
          </PillButton>
        </div>
      </div>
    );
  }

  return (
    <div className="task-body word-task">
      <SlideWord word={p.word!} />
      {!ready ? (
        <ReadyButton
          onReady={() => {
            setReady(true);
            save({ ready: true });
          }}
        />
      ) : (
        <>
          <ChoiceGrid
            options={p.options!}
            correct={p.word!}
            render={(v) => <WordPicture word={String(v)} size="88%" label="" />}
            describe={(v) => `Bilde: ${v}`}
            onPick={(ok) => {
              if (!answered.current && afterCue) void playCue(cues.get(afterCue));
              answered.current = true;
              respond(ok);
            }}
            help={help}
            solved={solved}
            hideOne
          />
          <HintAudioButton cueId={afterCue} label="Lydhint: hør ordet" onUse={useAnswerAudio} />
        </>
      )}
    </div>
  );
}

export function SentenceTask({ task, help, respond, solved, useAnswerAudio, save, saved }: TaskProps) {
  const p = task.params;
  const { cues } = useStore();
  const [ready, setReady] = useState(Boolean((saved as { ready?: boolean })?.ready));
  const answered = useRef(false);
  const afterCue = task.audio?.sentenceCueAfterResponse;
  const { actionScenes } = useStore().lib;
  return (
    <div className="task-body word-task">
      <div className="note-paper">
        <GlyphText text={p.sentence!} height="100%" label={`Lappen: ${p.sentence}`} weight={9} />
      </div>
      {!ready ? (
        <ReadyButton
          onReady={() => {
            setReady(true);
            save({ ready: true });
          }}
        />
      ) : (
        <>
          <ChoiceGrid
            options={p.options!}
            correct={p.answer as string}
            render={(v) => <ActionScene id={String(v)} size="100%" />}
            describe={(v) => actionScenes[String(v)] ?? String(v)}
            onPick={(ok) => {
              if (!answered.current && afterCue) void playCue(cues.get(afterCue), p.sentence);
              answered.current = true;
              respond(ok);
            }}
            help={help}
            solved={solved}
            hideOne
            size="xl"
          />
          <HintAudioButton cueId={afterCue} label="Lydhint: hør lappen" onUse={useAnswerAudio} />
        </>
      )}
    </div>
  );
}

export function AssembleTask({ task, help, respond, solved, save, saved, markAdult }: TaskProps) {
  const p = task.params;
  const word = p.word!;
  const tiles = (p.tiles ?? []).map(String);
  const cueId = task.audio?.stimulusCueId ?? `ord-${word}`;
  const st = useStimulus(cueId);
  const init = (saved as { slots?: (number | null)[] })?.slots ?? Array(word.length).fill(null);
  const [slots, setSlots] = useState<(number | null)[]>(init);
  const [selected, setSelected] = useState<number | null>(null);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (st.adultDone) markAdult();
  }, [st.adultDone]); // eslint-disable-line react-hooks/exhaustive-deps

  // Hint: første bokstav på plass.
  useEffect(() => {
    if (help >= 1 && slots[0] === null) {
      const i = tiles.findIndex((t, k) => t === word[0] && !slots.includes(k));
      if (i >= 0) place(i, 0);
    }
  }, [help]); // eslint-disable-line react-hooks/exhaustive-deps

  function place(tileIndex: number, slot: number) {
    if (solved) return;
    const next = slots.map((s) => (s === tileIndex ? null : s));
    next[slot] = tileIndex;
    setSlots(next);
    setSelected(null);
    save({ slots: next });
    if (next.every((s) => s !== null)) {
      const built = next.map((s) => tiles[s!]).join('');
      const ok = built === word;
      if (ok) chime('riktig');
      else {
        chime('prøv');
        setShake(true);
        setTimeout(() => {
          setShake(false);
          const kept = next.map((s, i) => (s !== null && tiles[s] === word[i] ? s : null));
          setSlots(kept);
          save({ slots: kept });
        }, 650);
      }
      respond(ok);
    }
  }

  if (st.needsAdult) {
    return (
      <div className="task-body word-task">
        <AdultAssist what="ord" say={word} onDone={() => st.setAdultDone(true)} />
      </div>
    );
  }

  return (
    <div className="task-body word-task">
      <div className="stimulus-row">
        {st.adultDone ? <span className="adult-badge small">Voksen sier «{word}»</span> : <StimulusButton cueId={cueId} label="Hør ordet" />}
      </div>
      <div className={`slots ${shake ? 'shake' : ''}`} role="group" aria-label={`${word.length} plasser til bokstaver`}>
        {slots.map((s, i) => (
          <button
            key={i}
            type="button"
            data-drop={`slot-${i}`}
            className={`slot ${s !== null ? 'is-filled' : ''} ${selected !== null ? 'is-target' : ''}`}
            aria-label={s !== null ? `Plass ${i + 1}: ${tiles[s]}. Trykk for å ta bort.` : `Plass ${i + 1}, tom`}
            onClick={() => {
              if (selected !== null) place(selected, i);
              else if (s !== null && !solved) {
                const next = slots.map((x, k) => (k === i ? null : x));
                setSlots(next);
                save({ slots: next });
              }
            }}
          >
            {s !== null ? (
              <GlyphText text={tiles[s]} height="70%" label="" weight={10} />
            ) : help >= 3 ? (
              <GlyphText text={word[i]} height="70%" color={C.greyLight} label="" weight={10} />
            ) : null}
          </button>
        ))}
      </div>
      <div className="tile-tray" role="group" aria-label="Bokstavbrikker">
        {tiles.map((t, i) =>
          slots.includes(i) ? (
            <span key={i} className="tile-ghost" aria-hidden="true" />
          ) : (
            <Tile
              key={i}
              id={`t${i}`}
              selected={selected === i}
              label={`Brikke ${t}`}
              disabled={solved}
              onTap={() => setSelected(selected === i ? null : i)}
              onDrop={(d) => place(i, Number(d.replace('slot-', '')))}
            >
              <GlyphText text={t} height="70%" label="" weight={10} />
            </Tile>
          ),
        )}
      </div>
    </div>
  );
}
