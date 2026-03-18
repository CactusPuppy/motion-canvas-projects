import { Code, Gradient, LezerHighlighter, makeScene2D, Rect, Txt } from '@motion-canvas/2d';
import { all, Color, createRef, createSignal, delay, easeInCubic, easeOutCubic, linear, loop, PlaybackState, usePlayback, Vector2, waitFor, waitUntil } from '@motion-canvas/core';
import { parser } from "@lezer/javascript";
import { createSign } from 'crypto';

parser.configure({dialect: "jsx"});
const highlighter = new LezerHighlighter(parser);

export default makeScene2D(function* (view) {
  if (usePlayback().state !== PlaybackState.Rendering) {
    view.fill(new Color("black").alpha(0.75));
  }

  yield* waitUntil("unreadable-code");

  const codeContainerRef = createRef<Rect>();
  const codeRef = createRef<Code>();
  const scrollAmount = createSignal<number>(0);
  const codeOverlay = createRef<Rect>();
  const codeOverlayDarken = createSignal<number>(0);
  view.add(<Rect
    ref={codeContainerRef}
    width={640}
    // height={580}
    // padding={32}
    fill={new Gradient({
      fromX: () => -codeContainerRef().width() / 2,
      toX: () => codeContainerRef().width() / 2,
      stops: [
        {color: new Color("gray").darken(2.2).alpha(0.9), offset: 0},
        {color: new Color("gray").darken(2).alpha(0.9), offset: 0.1},
        {color: new Color("gray").darken(2).alpha(0.9), offset: 0.9},
        {color: new Color("gray").darken(2.2).alpha(0.9), offset: 1},
      ]
    })}
    stroke={new Color("gray").alpha(0.5)}
    lineWidth={2}
    radius={16}
    clip
  >
    <Code topLeft={() => [-codeContainerRef().width() / 2 + 16, -580 / 2 + 16 - scrollAmount()]}
      highlighter={highlighter}
      fontSize={12}
      ref={codeRef}
      code={code + "\n" + code} />
    <Rect
      ref={codeOverlay}
      size={() => codeContainerRef().size()}
      radius={() => codeContainerRef().radius()}
      fill={() => new Gradient({
        fromY: () => -codeContainerRef().height() / 2,
        toY: () => codeContainerRef().height() / 2,
        stops: [
          {color: new Color("gray").darken(2.2 - 0.2 * codeOverlayDarken()).alpha(1), offset: 0},
          {color: new Color("gray").darken(2).alpha(codeOverlayDarken()), offset: 0.06},
          {color: new Color("gray").darken(2).alpha(codeOverlayDarken()), offset: 0.94},
          {color: new Color("gray").darken(2.2 - 0.2 * codeOverlayDarken()).alpha(1), offset: 1},
        ],
      })}
    />
  </Rect>);

  // codeContainerRef().save();
  codeContainerRef().lineWidth(0);
  codeContainerRef().height(0);
  codeContainerRef().padding(0);
  yield all(
    codeContainerRef().lineWidth(2, 0.75),
    codeContainerRef().height(580, 1.25),
    // codeContainerRef().padding(32, 1.25),
  );
  yield loop(() => scrollAmount(3400, 15, linear).to(0, 0));

  yield* waitUntil("hide-code");

  codeOverlay().add(<Txt text="?"
    opacity={() => codeOverlayDarken()}
    fontSize={400}
    fill={new Color("gray").darken(2.5)}
    shadowBlur={32}
    shadowColor={new Color("gray").darken(1.75)}
    fontFamily={"Config Monospace"} />)
  yield* codeOverlayDarken(0.9, 1);

  yield* waitUntil("close-box");

  yield* all(
    codeContainerRef().height(0, 1.25, easeInCubic),
    delay(0.75, codeContainerRef().lineWidth(0, 0.5)),
  );
});

const code = `import AbilityBox from '@src/components/overwatch/ability_box';
import {Circle, Filter, Img, is, Layout, makeScene2D,
  Rect, Txt, Node, Ray, Gradient} from '@motion-canvas/2d';
import {all, chain, Color, createRef, easeOutCubic, linear,
  loop, makeRef, PlaybackState, sequence, usePlayback,
  Vector2, waitFor, waitUntil} from '@motion-canvas/core';

import JaggedWall from "@/images/abilities/Jagged Wall.svg.png";
import PetalPlatform from "@/images/abilities/Petal Platform.png";
import Piledriver from "@/images/abilities/Piledriver.png";
import { TxtLeaf } from '@motion-canvas/2d/lib/components/TxtLeaf';

export default makeScene2D(function* (view) {
  if (usePlayback().state !== PlaybackState.Rendering) {
    view.fill(new Color("black"));
  }

  const MethodOneRef = createRef<Layout>();
  const MethodOneTitleRef = createRef<Txt>();

  const MethodTwoRef = createRef<Layout>();
  const MethodTwoTitleRef = createRef<Txt>();

  const MethodOneBackground = createRef<Rect>();
  const MethodTwoBackground = createRef<Rect>();
  const Divider = createRef<Rect>();
  // const HazardWallRef = createRef<AbilityBox>();
  view.add(<>
    <Layout ref={MethodOneTitleRef}
      layout={true}
      gap={16}
    >
    </Layout>
    <Layout ref={MethodOneRef} layout={true} gap={32} >
      <Node y={-220}>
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
          fromY: () => -MethodOneBackground().height() / 2,
          toY: () => MethodOneBackground().height() / 2,
          stops: [
            {color: (new Color("#f57749")).darken(0.5).alpha(0.4), offset: 0},
            {color: (new Color("#f57749")).darken(0.5).alpha(0), offset: 1},
          ]
        })}
        lineWidth={view.height() + 32}
        skewX={-45}
      />
    </Rect>

    <Layout ref={MethodTwoTitleRef}
      layout
      gap={16}
    />
    <Layout ref={MethodTwoRef} layout={true} gap={64}>
      <Node y={320}>
        <AbilityBox>
          <Img src={PetalPlatform} scale={.9} ref={(n) => n.filters.invert(1)} />
        </AbilityBox>
      </Node>
      <Node y={320}>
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
          fromY: () => -MethodTwoBackground().height() / 2,
          toY: () => MethodTwoBackground().height() / 2,
          stops: [
            {color: (new Color("#49b0f5")).darken(0.5).alpha(0), offset: 0},
            {color: (new Color("#49b0f5")).darken(0.5).alpha(0.4), offset: 1},
          ]
        })}
        lineWidth={() => MethodTwoBackground().height()}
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
    <Node ref={makeRef(MethodOneLetters, i)} y={-400}>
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
    <Node ref={makeRef(MethodTwoLetters, i)} y={140}>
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

  yield* waitUntil("maximize-method-one");
  MethodOneBackground().top(() => new Vector2(0, -view.height() / 2));
  MethodTwoBackground().save();
  Divider().save();
  MethodOneRef().findAll(is(AbilityBox)).forEach((box) => box.parent().save());
  MethodTwoRef().findAll(is(AbilityBox)).forEach((box) => box.parent().save());
  MethodOneLetters.forEach((letter) => letter.save());
  MethodTwoLetters.forEach((letter) => letter.save());
  yield sequence(0.1,
    sequence(0.07, ...MethodTwoRef().findAll(is(AbilityBox))
      .map((box) => box.parent().position(box.parent().position().addY(view.height() / 2), 0.75))),
    sequence(0.035, ...MethodTwoLetters
      .map((letter) => letter.position(letter.position().addY(view.height() / 2), 0.75))),
    chain(
      all(
        MethodOneBackground().height(view.height() + 16, 0.75),
        MethodTwoBackground().position(MethodTwoBackground().position().addY(view.height() / 2 + 16), 0.75),
        Divider().position(Divider().position().addY(view.height() / 2 + 16), 0.75),
        sequence(0.05,
          ...MethodOneRef().findAll(is(AbilityBox))
            .map((box) => box.parent().position(box.parent().position().addY(view.height() / 4), 0.75)),
          ...MethodOneLetters
            .map((letter) => letter.position(letter.position().addY(view.height() / 4), 0.75)),
        ),
      ),
      all(
        MethodOneTitleRef().scale(1.5, 0.75),
        MethodOneRef().scale(1.5, 0.75),
      )
    )
  );

  yield* waitUntil("back-to-overview");
  yield* chain(
    all(
      MethodOneTitleRef().scale(1, 0.75),
      MethodOneRef().scale(1, 0.75),
    ),
    all(
      MethodOneBackground().height(view.height() / 2, 1),
      MethodTwoBackground().restore(1),
      Divider().restore(1),
      sequence(0.07,
        sequence(0.035, ...MethodOneLetters.map((letter) => letter.restore(1))),
        ...MethodOneRef().findAll(is(AbilityBox)).map((box) => box.parent().restore(1)),
      ),
      sequence(0.07,
        sequence(0.035, ...MethodTwoLetters.map((letter) => letter.restore(1))),
        ...MethodTwoRef().findAll(is(AbilityBox)).map((box) => box.parent().restore(1)),
      ),
      MethodTwoRef().restore(1),
    ),
  );

  yield* waitUntil("maximize-method-two");

  MethodTwoBackground().save();
  Divider().save();
  MethodOneRef().findAll(is(AbilityBox)).forEach((box) => box.parent().save());
  MethodTwoRef().findAll(is(AbilityBox)).forEach((box) => box.parent().save());
  MethodOneLetters.forEach((letter) => letter.save());
  MethodTwoLetters.forEach((letter) => letter.save());
  MethodTwoBackground().bottom(() => new Vector2(0, view.height() / 2));

  yield sequence(0.1,
    sequence(0.035, ...MethodOneLetters
      .map((letter) => letter.position(letter.position().addY(-view.height() / 2), 0.75))),
    sequence(0.07, ...MethodOneRef().findAll(is(AbilityBox))
      .map((box) => box.parent().position(box.parent().position().addY(-view.height() / 2), 0.75))),
    chain(
      all(
        MethodOneBackground().position(MethodOneBackground().position().addY(-view.height() / 2 - 16), 0.75),
        MethodTwoBackground().height(view.height() + 16, 0.75),
        Divider().position(Divider().position().addY(-view.height() / 2 - 16), 0.75),
        sequence(0.05,
          ...MethodTwoLetters
            .map((letter) => letter.position(letter.position().addY(-view.height() / 4), 0.75)),
          ...MethodTwoRef().findAll(is(AbilityBox))
            .map((box) => box.parent().position(box.parent().position().addY(-view.height() / 4), 0.75)),
        ),
      ),
      all(
        MethodTwoTitleRef().scale(1.5, 0.75),
        MethodTwoRef().scale(1.5, 0.75),
      )
    ),
  );

  yield* waitUntil("back-to-overview-2");
});
`;
