import AbilityBox from '@src/components/overwatch/ability_box';
import {Circle, Filter, Img, is, Layout, makeScene2D, Rect, Txt, Node, Ray, Gradient} from '@motion-canvas/2d';
import {all, chain, Color, createRef, Direction, easeOutCubic, linear, loop, makeRef, PlaybackState, sequence, usePlayback, waitFor, waitUntil} from '@motion-canvas/core';

import JaggedWall from "@/images/abilities/Jagged Wall.svg.png";
// import EMP from "@/images/abilities/EMP.png";
import PetalPlatform from "@/images/abilities/Petal Platform.png";
import Piledriver from "@/images/abilities/Piledriver.png";
import { slideFadeIn } from '@/src/utils/slideFades';

export default makeScene2D(function* (view) {
  if (usePlayback().state !== PlaybackState.Rendering) {
    view.fill(new Color("black"));
  }

  yield* waitFor(20);
  yield* waitUntil("overview");

  const MethodOneRef = createRef<Layout>();
  const MethodOneTitleRef = createRef<Txt>();

  const MethodTwoRef = createRef<Layout>();
  const MethodTwoTitleRef = createRef<Txt>();

  const MethodOneBackground = createRef<Rect>();
  const MethodTwoBackground = createRef<Rect>();
  const Divider = createRef<Rect>();
  // const HazardWallRef = createRef<AbilityBox>();
  view.add(<>
    <Layout ref={MethodOneTitleRef} layout={true} y={-400} gap={16} />
    <Layout ref={MethodOneRef} layout={true} gap={32} y={-220}>
      <Node>
        <AbilityBox>
          <Img src={JaggedWall} scale={1} skewY={-2} />
        </AbilityBox>
      </Node>
    </Layout>
    <Rect ref={MethodOneBackground}
      width={view.width}
      height={view.height() / 2}
      position={{x: 0, y: -view.height() / 4}}
      zIndex={-1}
      fill={(new Color("#f57749")).alpha(0.4)}
      clip
    >
      <Ray
        fromX={-view.width()}
        toX={view.width()}
        lineDash={[80, 80]}
        // stroke={(new Color("#f57749")).darken(0.5).alpha(0.4)}
        stroke={new Gradient({
          fromY: -view.height() / 4,
          toY: view.height() / 4,
          stops: [
            {color: (new Color("#f57749")).darken(0.5).alpha(0.4), offset: 0},
            {color: (new Color("#f57749")).darken(0.5).alpha(0), offset: 1},
          ]
        })}
        lineWidth={view.height() / 2}
        skewX={-45}
      />
    </Rect>

    <Layout ref={MethodTwoTitleRef} layout={true} y={140} gap={16} />
    <Layout ref={MethodTwoRef} layout={true} gap={64} y={320}>
      <Node opacity={0}>
        <AbilityBox>
          <Img src={PetalPlatform} scale={.9} ref={(n) => n.filters.invert(1)} />
        </AbilityBox>
      </Node>
      <Node opacity={0}>
        <AbilityBox>
          <Img src={Piledriver} scale={.9} ref={(n) => n.filters.invert(1)} />
        </AbilityBox>
      </Node>
    </Layout>
    <Rect ref={MethodTwoBackground}
      width={view.width}
      height={view.height() / 2}
      position={{x: 0, y: view.height() / 4}}
      zIndex={-1}
      fill={new Color("#49b0f5").alpha(0.4)}>
      <Ray
        fromX={-view.width()}
        toX={view.width()}
        lineDash={[80, 80]}
        // stroke={(new Color("#49b0f5")).darken(0.5).alpha(0.4)}
        stroke={new Gradient({
          fromY: -view.height() / 4,
          toY: view.height() / 4,
          stops: [
            {color: (new Color("#49b0f5")).darken(0.5).alpha(0), offset: 0},
            {color: (new Color("#49b0f5")).darken(0.5).alpha(0.4), offset: 1},
          ]
        })}
        lineWidth={view.height() / 2}
        skewX={45}
      />
    </Rect>

    <Rect ref={Divider} width={view.width() + 32} height={16} fill={"white"} radius={999} />
  </>);
  yield loop(() => chain(
    MethodOneBackground().findFirst(is(Ray)).lineDashOffset(-160, 2, linear),
    MethodOneBackground().findFirst(is(Ray)).lineDashOffset(0, 0, linear),
  ));
  yield loop(() => chain(
    MethodTwoBackground().findFirst(is(Ray)).lineDashOffset(-160, 2, linear),
    MethodTwoBackground().findFirst(is(Ray)).lineDashOffset(0, 0, linear),
  ));
  const MethodOneLetters = [] as Node[];
  "Method One".split(" ").forEach((letter, i) => {
    MethodOneTitleRef().add(
    <Node opacity={0} ref={makeRef(MethodOneLetters, i)}>
      <Txt
        textWrap={"pre"}
        text={letter}
        fontFamily={"Config"}
        fontWeight={800}
        fill={(new Color("#f57749")).saturate(2).brighten(2).alpha(0.75)}
        // fill={"white"}
        fontSize={72} />
    </Node>);
  });
  const MethodTwoLetters = [] as Node[];
  "Method Two".split(" ").forEach((letter, i) => {
    MethodTwoTitleRef().add(
    <Node opacity={0} ref={makeRef(MethodTwoLetters, i)}>
      <Txt
        textWrap={"pre"}
        text={letter}
        fontFamily={"Config"}
        fontWeight={800}
        fill={new Color("#49b0f5").saturate(2).brighten(2).alpha(0.75)}
        // fill={"white"}
        fontSize={72} />
    </Node>);
  });

  // yield loop(() => HazardWallRef().activation(1, 0.1, linear).wait(0.5).back(0.1, linear).wait(1));
  yield MethodOneBackground().opacity(0);
  yield MethodTwoBackground().opacity(0);
  // MethodOneRef().findAll(is(AbilityBox)).forEach((box) => box.parent().position({x: 0, y: -view.height() / 2}));
  // MethodTwoRef().findAll(is(AbilityBox)).forEach((box) => box.parent().position({x: 0, y: view.height() / 2}));
  yield Divider().position({x: -view.width() - 16, y: 0});

  yield Divider().position({x: 0, y: 0}, 0.75, easeOutCubic);
  yield MethodOneBackground().opacity(1, 1);
  yield MethodTwoBackground().opacity(1, 1);

  yield sequence(0.25,
    ...MethodOneRef().findAll(is(AbilityBox)).map((box) => slideFadeIn(box.parent(), 1, Direction.Top, 50)),
    sequence(0.1, ...MethodOneLetters.map((letter) => slideFadeIn(letter, 0.75, Direction.Top, 25))),
  );
  yield sequence(0.15,
    sequence(0.1, ...MethodTwoLetters.map((letter) => slideFadeIn(letter, 0.75, Direction.Bottom, 25))),
    sequence(0.1, ...MethodTwoRef().findAll(is(AbilityBox)).map((box) => slideFadeIn(box.parent(), 1, Direction.Bottom, 50))),
  );


  yield* waitUntil("fade-out");
});
