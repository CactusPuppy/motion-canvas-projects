import patch_notes_raw from "./PatchNotes_Stats.jsonc?raw";

import {Circle, Gradient, Layout, Line, makeScene2D, Node, Rect, Txt} from '@motion-canvas/2d';
import {all, createEffect, createRef, createRefArray, createSignal, delay, Direction, easeInOutQuart, easeInOutQuint, easeOutCubic, easeOutQuint, PlaybackState, PossibleColor, sequence, spawn, useLogger, usePlayback, waitFor, waitUntil} from '@motion-canvas/core';
import { differenceInDays, differenceInMilliseconds, eachYearOfInterval, interval, intervalToDuration, sub } from "date-fns";

import { parse, ParseError } from "jsonc-parser";
import { slideFadeIn } from "../../utils/slideFades";

interface PatchNote {
  date: string;
  highlights: string[];
  workshop_highlights: string[];
  notes?: string[];
  updates: {
    general: number;
    gamemode: number;
    hero: number;
    workshop: number;
  },
  bug_fixes: {
    general: number;
    gamemode: number;
    hero: number;
    workshop: number;
  }
}

const gold = "#edcf28";
const cyan = "#7dede5";
const gray = "#6f6f7a";

export default makeScene2D(function* (view) {
  if (usePlayback().state !== PlaybackState.Rendering) {
    view.fill("#000000aa");
  }

  let errors: ParseError[] = [];
  const patch_notes: PatchNote[] = parse(patch_notes_raw, errors);
  if (errors.length > 0) {
    useLogger().error(`Errors parsing patch notes ${JSON.stringify(errors)}`);
    return;
  }

  const timelineRef = createRef<Line>();
  const timelineWidth = createSignal(0);

  view.add(<Line zIndex={10} ref={timelineRef} x={-view.width() / 2} opacity={0} lineWidth={4} stroke={"#ccc"} lineCap={"round"}
    points={() => [[0,0], [timelineWidth(), 0]]} />);

  const timelineStartDate = sub(new Date(patch_notes[0].date), { days: 7 });
  timelineStartDate.setHours(0, 0, 0, 0);
  const timelineEndDate = new Date("2024-07-31");
  timelineEndDate.setHours(0, 0, 0, 0);
  const timelineLengthInDays = differenceInDays(timelineEndDate, timelineStartDate);
  // useLogger().info(`Timeline length in days: ${timelineLengthInDays}`);

  const patchNoteDots = createRefArray<Circle>();
  const patchNoteHeights: number[] = [];
  patch_notes.forEach((patch_note, i) => {
    const timelineFraction = differenceInDays(new Date(patch_note.date), timelineStartDate) / timelineLengthInDays;

    const timelineX = view.width() * timelineFraction - view.width() / 2;

    let fillColor: PossibleColor = gray;
    let zIndex = 0;
    if (patch_note.workshop_highlights.length > 0) {
      fillColor = gold;
      zIndex = 3;
    } else if (patch_note.bug_fixes.workshop > 0) {
      fillColor = cyan;
      zIndex = 1;
    }

    const patchNoteHeight = Math.log(
      Object.values(patch_note.updates).reduce((prev, curr) => prev + curr, 0)
      + Object.values(patch_note.bug_fixes).reduce((prev, curr) => prev + curr, 0) * 0.5
      + 1) * 16;

    patchNoteHeights.push(patchNoteHeight);
    view.add(<Rect
      ref={patchNoteDots}
      width={4}
      height={0}
      fill={fillColor}
      zIndex={zIndex}
      bottom={() => [timelineX, 0]} />);
  });

  const yearMarkers = eachYearOfInterval(interval(timelineStartDate, timelineEndDate, { assertPositive: true }));
  const yearMarkerLines = createRefArray<Line>();
  // useLogger().info(`Year markers: ${yearMarkers.map((yearMarker) => yearMarker.toISOString())}`);
  yearMarkers.forEach((yearMarker, i) => {
    const yearFraction = differenceInDays(yearMarker, timelineStartDate) / timelineLengthInDays;
    const yearX = view.width() * yearFraction - view.width() / 2;
    view.add(<Line
      ref={yearMarkerLines}
      x={yearX}
      opacity={0}
      zIndex={-1}
      points={[[0, 0], [0, view.height() / 24]]}
      end={0}
      lineCap={"round"}
      lineDash={[10, 10]}
      lineWidth={4} stroke={"#fff"}>
      <Txt fontFamily={"Config"} fontWeight={200} left={() => [0, view.height() / 24 * yearMarkerLines[i].end()]} paddingLeft={16} text={yearMarker.getFullYear().toString()} fill={"#fff"} fontSize={32} />
    </Line>);
  });



  const titleFill = new Gradient({fromY: -36, toY: 36, stops: [{color: "#fff", offset: 0}, {color: "#aaa", offset: 1}]});

  yield* waitUntil("expandTimeline");

  view.add(<Layout
    ref={title => spawn(delay(0.15, slideFadeIn(title, 0.5, Direction.Left, 0.1)))}
    opacity={0}
    layout={true}
    direction={"column"}
    justifyContent={"start"}
    offset={[-1,-1]}
    topLeft={[-view.width() / 2 + 50, -view.height() / 2 + 24]}>
      <Txt
        text={"Overwatch Patch Timeline"}
        fontSize={92}
        fontFamily={"BigNoodleTooOblique"}
        fontWeight={200}
        fill={titleFill}/>
  </Layout>);

  const legendRef = createRef<Layout>();
  // Add legend
  view.add(
    <Layout
      ref={legendRef}
      layout={true}
      direction={"column"}
      gap={8}
      width={600}
      topLeft={() => [-view.width() / 2 + 50, -view.height() / 2 + 142]}
      alignItems={"start"}
      justifyContent={"start"}>
      <Layout>
        <Layout direction={"row"} gap={16} alignItems={"center"}>
          <Rect size={32} radius={6} fill={gold} />
          <Txt text={"Major Workshop update"} fontSize={28} fontWeight={100} fill="white" fontFamily={"Config"}/>
        </Layout>
      </Layout>
      <Layout>
        <Layout direction={"row"} gap={16} alignItems={"center"}>
          <Rect size={32} radius={6} fill={cyan} />
          <Txt text={"Workshop bug fixes"} fontSize={28} fontWeight={100} fill="white" fontFamily={"Config"}/>
        </Layout>
      </Layout>
      <Layout>
        <Layout direction={"row"} gap={16} alignItems={"center"}>
          <Rect size={32} radius={6} fill={gray} />
          <Txt text={"Nothing related to Workshop"} fontSize={28} fontWeight={100} fill="white" fontFamily={"Config"}/>
        </Layout>
      </Layout>
    </Layout>
  );
  legendRef().children().forEach((child) => child.children()[0].opacity(0));


  let lastInitiatedIndex = -1;
  let lastYearInitiatedIndex = -1;
  createEffect(() => {
    let i = lastInitiatedIndex + 1;
    if (i >= patchNoteDots.length) return;
    while (i < patchNoteDots.length && patchNoteDots[i].position().x + view.width() / 2 < timelineWidth()) {
      const patchNoteDot = patchNoteDots[i];
      const patchNoteHeight = patchNoteHeights[i];
      spawn(patchNoteDot.height(patchNoteHeight, 0.4, easeOutCubic));
      lastInitiatedIndex = i;
      i += 1;
    }
  });

  createEffect(() => {
    let i = lastYearInitiatedIndex + 1;
    if (i >= yearMarkerLines.length) return;
    while (i < yearMarkerLines.length && yearMarkerLines[i].position().x + view.width() / 2 < timelineWidth()) {
      const yearMarkerLine = yearMarkerLines[i];
      yearMarkerLine.add(<Circle
        ref={endCapDot => spawn(endCapDot.size(12, 0.75, easeOutCubic))}
        fill="white"
        position={() => yearMarkerLine.getPointAtPercentage(yearMarkerLine.end()).position} />)
      spawn(all(
        yearMarkerLine.opacity(0.75, 0.5),
        // yearMarkerLine.start(0, 1.5, easeOutCubic),
        yearMarkerLine.end(1, 0.75, easeOutCubic),
      ));
      lastYearInitiatedIndex = i;
      i += 1;
    }
  });

  yield* all(
    timelineRef().opacity(1, 1.25),
    timelineWidth(view.width, 2),
    delay(0.45, sequence(0.1,
      // ...legendRef().children().map((child) => child.opacity(1, 0.5)))),
      ...legendRef().children().map((child) => slideFadeIn(child.children()[0] as Layout, 0.5, Direction.Left, 20)))),
  );



  yield* waitFor(1);
});
