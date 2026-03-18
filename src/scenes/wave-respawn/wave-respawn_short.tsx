import {Camera, Circle, Grid, Line, makeScene2D, Txt, Node, Rect, is, Layout, Gradient} from '@motion-canvas/2d';
import {all, cancel, chain, Color, createEffect, createRef, createRefArray, createSignal, delay, Direction, easeInCubic, easeInOutQuad, easeInOutQuart, easeInOutSine, easeOutCubic, easeOutQuad, linear, sequence, spawn, useDuration, Vector2, waitFor, waitUntil} from '@motion-canvas/core';
import { Hero, HeroIcon } from '../../components/HeroIcon';
import { KillfeedEntry } from '../../components/KillfeedEntry';
import OwCircularTimer from '../../components/overwatch/ow_circular_timer';
import { slideFadeOut } from '../../utils/slideFades';
import { pulse } from '../../utils/pulse';

// import Healthbar from "../../components/overwatch/healthbar";
const green = new Color("#45ff57");
const red = new Color("#ff4545");
const yellow = new Color("#fffa45");
const orange = new Color("#ff9a45");
const white = new Color("#ffffff");

const friendlyColor = new Color("#25cced");
const enemyColor = new Color("#e72f51");

export default makeScene2D(function* (view) {
  const camera = createRef<Node>();
  view.add(<Node ref={camera} position={[40, -180]} scale={1} />);

  yield* waitUntil("initGraph");

  const backgroundGrid = createRef<Grid>();
  camera().add(<Grid
    ref={backgroundGrid}
    width={"125%"}
    height={"150%"}
    stroke={"#666"}
    end={0}
    zIndex={-10}
  />);
  yield backgroundGrid().end(1, 0.75);

  const maxRespawnTime = createSignal(0);
  const respawnTimeToYCoord = (time: number) => 640 - 80 * time;
  const secondMarkers: Txt[] = [];
  let goingUp = true;
  createEffect(() => {
    const targetCount = goingUp ? Math.ceil(maxRespawnTime()) : Math.floor(maxRespawnTime());
    let i = secondMarkers.length;
    // add any missing markers
    for (; i <= targetCount; i++) {
      const txt = new Txt({
        text: i.toString(),
        fill: "white",
        fontSize: 24,
        y: 640 - 80 * i,
        x: -360,
        opacity: 0,
        scale: 0.5
      });
      camera().add(txt);
      secondMarkers.push(txt);
      spawn(all(txt.scale(1, 0.2), txt.opacity(1, 0.2)));
    }
    // remove any extra markers
    for (; i > targetCount + 1; i--) {
      const txt = secondMarkers.pop()!;
      if (txt) {
        spawn(all(txt.scale(0.5, 0.2), txt.opacity(0, 0.2).do(() => txt.remove())));
      }
    }
  });
  yield maxRespawnTime(10, 0.75, easeOutQuad);

  const respawnLine = createRef<Line>();
  camera().add(<Line
    ref={respawnLine}
    stroke={"white"}
    lineWidth={8}
    y={640}
    points={[
      {x: -320, y: 0},
      {x: 320, y: 0}
    ]}
    start={0.5}
    end={0.5}
    opacity={0}
    lineCap={"round"}
  />);

  const maxRespawnTimeLine = createRef<Line>();
  camera().add(<Line
    ref={maxRespawnTimeLine}
    stroke={"white"}
    lineWidth={8}
    y={() => respawnTimeToYCoord(Math.max(10, maxRespawnTime()))}
    points={[
      {x: -320, y: 0},
      {x: 320, y: 0}
    ]}
    start={0.5}
    end={0.5}
    opacity={0}
    lineCap={"round"}
  />);
  camera().add(<Txt
    ref={(yAxisLabel) => {
      spawn(yAxisLabel.opacity(1, 0.75));
      spawn(yAxisLabel.text("Seconds Until Respawn", 0.55));
    }}
    text={""}
    fill={"white"}
    fontFamily={"Config Monospace"}
    fontSize={28}
    x={-420}
    y={() => respawnTimeToYCoord(Math.max(10, maxRespawnTime()) / 2)}
    opacity={0}
    rotation={-90} />);
  yield* delay(0.2, all(
    respawnLine().start(0, 0.75),
    respawnLine().end(1, 0.75),
    respawnLine().opacity(1, 0.65),
    delay(0.1, all(
      maxRespawnTimeLine().start(0, 0.75),
      maxRespawnTimeLine().end(1, 0.75),
      maxRespawnTimeLine().opacity(1, 0.65),
    )),
  ));
  yield all(
    camera().scale(1.1, 0.75)
  );
  yield* waitUntil("moveMaxRespawnTime");
  const diffArrow = createRef<Line>();
  camera().add(<Line
    ref={diffArrow}
    stroke={red}
    lineWidth={16}
    x={80}
    points={() => [
      {x: 0, y: respawnTimeToYCoord(10)},
      {x: 0, y: respawnTimeToYCoord(maxRespawnTime())}
    ]}
    endArrow={true}
    opacity={0}
    shadowBlur={8}
    shadowColor={red.darken(1)}
  >
    <Txt
      fill={red}
      fontFamily={"Config Medium"}
      fontSize={36}
      right={() => [-40, (respawnTimeToYCoord(10) + respawnTimeToYCoord(maxRespawnTime())) / 2]} >
      +2 Seconds
    </Txt>
  </Line>);

  yield* all(
    diffArrow().opacity(1, 0.5),
    maxRespawnTime(12, 0.75, easeInOutQuart),
    camera().position(camera().position().add([0, 80]), 0.75)
  );

  yield* waitUntil("overtimeBefore");
  yield diffArrow().opacity(0, 0.25).do(() => diffArrow().remove());
  const overtimePenalty = createRef<Rect>();
  const overtimePenaltyLabel = createRef<Txt>();
  camera().add(<Rect
    ref={overtimePenalty}
    bottom={() =>[0, respawnTimeToYCoord(12)]}
    size={() => [640, 80 * (maxRespawnTime() - 12)]}
    fill={orange.alpha(0.6)}
    zIndex={-10}
  >
    <Txt
      ref={overtimePenaltyLabel}
      fontFamily={"Config Medium"}
      opacity={0}
      text={"Overtime Penalty"}
      fill={orange.brighten(3)}
      shadowBlur={8}
      shadowColor={orange.darken(1)}
      fontSize={36} />
  </Rect>);
  yield* all(
    delay(0.25, overtimePenaltyLabel().opacity(0.6, 0.5)),
    maxRespawnTime(15, 1, easeInOutQuart),
    camera().position(camera().position().add([0, 80]), 1.25)
  );

  yield* waitUntil("overtimeAfter");
  goingUp = false;
  yield* maxRespawnTime(14, 0.5, easeInOutQuart);

  yield* waitUntil("overtimeAfterFlashpoint");
  yield* maxRespawnTime(13, 0.5, easeInOutQuart);

  yield* waitUntil("reset");
  yield* all(
    maxRespawnTime(12, 0.75, easeInOutQuart),
    camera().position(camera().position().add([0, -80]), 0.75),
    overtimePenaltyLabel().opacity(0, 0.5).do(() => overtimePenalty().remove()),
  );
  overtimePenalty().remove();

  yield* waitUntil("engagementMovement");
  yield all(
    camera().scale(1, 1),
    camera().position(camera().position().add([0, 80]), 1),
  );

  const killfeed = createRef<Layout>();
  view.add(<Layout
    ref={killfeed}
    layout={true}
    direction={"column-reverse"}
    // y={-4.2 * spacing}
    topRight={() => new Vector2(view.width() * 0.5, view.height() * -0.5)}
    padding={60}
    gap={8}
    alignItems={"end"}
    width={view.width()}
    scale={1.15}
  />);

  const introKillfeedEntry = createRef<KillfeedEntry>();
  killfeed().add(<KillfeedEntry ref={introKillfeedEntry}
    killerHero={Hero.Junkrat}
    killerName='Looky'
    killerTeamColor={enemyColor}
    victimHero={Hero.Venture}
    victimName='CactusPuppy'
    victimTeamColor={friendlyColor}
  />);

  const waveWindowTimer = createRef<Circle>();
  const waveWindowTimerFill = createSignal(0);
  view.add(<Circle ref={waveWindowTimer}
    size={320}
    stroke={white.darken(1).alpha(0.35)}
    lineWidth={32}
    opacity={0}
    position={[0, -580]}
    scale={0.75}
  >
    <Circle
      size={320}
      stroke={white}
      lineWidth={32}
      rotation={-90}
      startAngle={0}
      endAngle={() => waveWindowTimerFill() * 360}
    />
    <Txt
      text={() => Math.ceil( waveWindowTimerFill() * 6).toString(10)}
      fill={white}
      fontFamily={"Config Monospace"}
      fontSize={132}
    />
  </Circle>);
  yield* waitUntil("showWaveWindowTimer");
  yield waveWindowTimer().opacity(1, 0.75);
  yield waveWindowTimerFill(1, 1);
  yield* waitUntil("waveStart");
  const firstHeroIcon = createRef<HeroIcon>();
  camera().add(<HeroIcon ref={firstHeroIcon}
    hero={Hero.Venture}
    position={[-240, respawnTimeToYCoord(12)]}
    size={96}
    isFlat={true}
    opacity={0}
    cache
  >
    <Rect
      size={96}
      fill={new Color("#79614E").darken(2).alpha(0.85)}
      compositeOperation={"destination-over"}
    />
    <Rect
      size={96}
      fill={new Color("#000").alpha(0.5)}
    />
    <Rect
      size={96}
      stroke={"#79614E"}
      lineWidth={8}
      radius={8}
      shadowColor={new Color("#79614E").darken()}
      shadowBlur={20}
    />
    <OwCircularTimer
      bgColor={red.alpha(0.5)}
      scale={0.17}
      timerMax={12}
      timerValue={12}
      opacity={0.8}
      txtProps={{ fontSize: 160 }} />
  </HeroIcon>);
  yield all(
    firstHeroIcon().opacity(1, 0.15),
    // firstHeroIcon().scale(1.15, 0.15).to(1, 0.2),
    pulse(firstHeroIcon().findAll(is(Rect))[2], view, 1, 1.25),
  );
  yield all(
    firstHeroIcon().findFirst(is(OwCircularTimer)).timerValue(6, 6, linear),
    firstHeroIcon().position(firstHeroIcon().position().add([0, 80 * 6]), 6, linear),
  );
  yield* introKillfeedEntry().animateIn();
  yield waveWindowTimerFill(0, 6, linear).do(() => waveWindowTimer().findFirst(is(Txt)).fill(red));
  yield delay(0.2, all(
    waveWindowTimer().scale(0.55, 1.25),
    waveWindowTimer().position(waveWindowTimer().position().add([0, 80]), 1.25),
  ));

  yield* waitUntil("waveRespawn01");
  const introKillfeedEntry2 = createRef<KillfeedEntry>();
  killfeed().add(<KillfeedEntry ref={introKillfeedEntry2}
    killerHero={Hero.Genji}
    killerName='Overjump'
    victimHero={Hero.Lucio}
    victimName='Netux'
    killerTeamColor={enemyColor}
    victimTeamColor={friendlyColor}
  />);
  const waveHeroIcon02 = createRef<HeroIcon>();
  camera().add(<HeroIcon ref={waveHeroIcon02}
    hero={Hero.Lucio}
    position={() => [-120, firstHeroIcon().position().y]}
    size={96}
    isFlat={true}
    opacity={0}
    cache
  >
    <Rect
      size={96}
      fill={new Color("#84c951").darken(2).alpha(0.85)}
      compositeOperation={"destination-over"}
    />
    <Rect
      size={96}
      fill={new Color("#000").alpha(0.5)}
    />
    <Rect
      size={96}
      stroke={"#84c951"}
      lineWidth={8}
      radius={8}
      shadowColor={new Color("#84c951").darken()}
      shadowBlur={20}
    />
    <OwCircularTimer
      bgColor={red.alpha(0.5)}
      scale={0.17}
      timerMax={12}
      timerValue={() => firstHeroIcon().findFirst(is(OwCircularTimer)).timerValue()}
      opacity={0.8}
      txtProps={{ fontSize: 160 }} />
  </HeroIcon>);
  yield all(
    pulse(waveHeroIcon02().findAll(is(Rect))[2], view, 1, 1.25),
    waveHeroIcon02().opacity(1, 0.15)
  );

  yield introKillfeedEntry2().animateIn();

  yield* waitUntil("waveRespawn02");
  const waveHeroIcon03 = createRef<HeroIcon>();
  camera().add(<HeroIcon ref={waveHeroIcon03}
    hero={Hero.Genji}
    position={() => [0, firstHeroIcon().position().y]}
    size={96}
    isFlat={true}
    opacity={0}
    cache
  >
    <Rect
      size={96}
      fill={new Color("#95ef42").desaturate(2).darken(3).alpha(0.85)}
      compositeOperation={"destination-over"}
    />
    <Rect
      size={96}
      fill={new Color("#000").alpha(0.5)}
    />
    <Rect
      size={96}
      stroke={"#95ef42"}
      lineWidth={8}
      radius={8}
      shadowColor={new Color("#95ef42").darken()}
      shadowBlur={20}
    />
    <OwCircularTimer
      bgColor={red.alpha(0.5)}
      scale={0.17}
      timerMax={12}
      timerValue={() => firstHeroIcon().findFirst(is(OwCircularTimer)).timerValue()}
      opacity={0.8}
      txtProps={{ fontSize: 160 }} />
  </HeroIcon>);
  yield all(
    // waveHeroIcon03().scale(1.25, 0.15).to(1, 0.2),
    waveHeroIcon03().opacity(1, 0.15),
    pulse(waveHeroIcon03().findAll(is(Rect))[2], view, 1, 1.25),
  );
  const introKillfeedEntry3 = createRef<KillfeedEntry>();
  killfeed().add(<KillfeedEntry ref={introKillfeedEntry3}
    killerHero={Hero.Reinhardt}
    killerName='Eclips'
    victimHero={Hero.Genji}
    victimName='Coathar'
    killerTeamColor={enemyColor}
    victimTeamColor={friendlyColor}
  />);
  yield introKillfeedEntry3().animateIn();

  yield* waitUntil("makeWaveSolo");

  yield waveWindowTimer().opacity(0, 0.5).do(() => waveWindowTimer().remove());
  yield sequence(0.05,
    firstHeroIcon().opacity(0, 0.4, linear).do(() => firstHeroIcon().remove()),
    waveHeroIcon02().opacity(0, 0.4, linear).do(() => waveHeroIcon02().remove()),
    waveHeroIcon03().opacity(0, 0.4, linear).do(() => waveHeroIcon03().remove()),
  );
  yield sequence(0.05,
    introKillfeedEntry().animateOut(),
    introKillfeedEntry2().animateOut(),
    introKillfeedEntry3().animateOut(),
  );

  yield* waitUntil("soloWaveStart");
  const soloHeroIcon = createRef<HeroIcon>();
  camera().add(<HeroIcon ref={soloHeroIcon}
    hero={Hero.Widowmaker}
    position={[-240, respawnTimeToYCoord(12)]}
    size={96}
    isFlat={true}
    opacity={0}
    cache
  >
    <Rect
      size={96}
      fill={new Color("#9d69a6").darken(2).desaturate(1.5).alpha(0.85)}
      compositeOperation={"destination-over"}
    />
    <Rect
      size={96}
      fill={new Color("#000").alpha(0.5)}
    />
    <Rect
      size={96}
      stroke={"#9d69a6"}
      lineWidth={8}
      radius={8}
      shadowColor={new Color("#9d69a6").darken()}
      shadowBlur={20}
    />
    <OwCircularTimer
      bgColor={red.alpha(0.5)}
      scale={0.17}
      timerMax={12}
      timerValue={12}
      opacity={0.8}
      txtProps={{ fontSize: 160 }} />
  </HeroIcon>);
  const soloWaveTimer = createRef<OwCircularTimer>();
  view.add(<OwCircularTimer
    ref={soloWaveTimer}
    timerMax={6}
    timerValue={6}
    position={[0, -500]}
    bgColor={white.darken(1).alpha(0.35)}
    fgColor={white}
    scale={0.55}
    opacity={0} />);
  const soloWaveDuration = useDuration("soloWaveDuration");
  const soloKillfeedEntry = createRef<KillfeedEntry>();
  killfeed().add(<KillfeedEntry ref={soloKillfeedEntry}
    killerHero={Hero.Widowmaker}
    killerName='MixedFreight'
    victimHero={Hero.Widowmaker}
    victimName='KarQ'
    killerTeamColor={enemyColor}
    victimTeamColor={friendlyColor}
    wasCrit={true}
  />);
  yield soloWaveTimer().opacity(1, 0.25)
  yield all(
    soloHeroIcon().opacity(1, 0.15),
    // soloHeroIcon().scale(1.25, 0.15).to(1, 0.2),
    pulse(soloHeroIcon().findAll(is(Rect))[2], view, 1, 1.25),
  );
  yield soloKillfeedEntry().animateIn();
  yield soloWaveTimer().timerValue(0, soloWaveDuration, easeInOutQuad).do(() => soloWaveTimer().findFirst(is(Txt)).fill(red));
  yield soloHeroIcon().position([soloHeroIcon().position().x, respawnTimeToYCoord(12)]);
  yield all(
    soloHeroIcon().findFirst(is(OwCircularTimer)).timerValue(6, soloWaveDuration, easeInOutQuad),
    soloHeroIcon().position(soloHeroIcon().position().addY(80 * 6), soloWaveDuration, easeInOutQuad),
  );
  yield* waitFor(soloWaveDuration);
  yield delay(0.5, soloKillfeedEntry().animateOut());

  yield* waitUntil("soloRespawnBoost")
  const respawnBoostTrail = createRef<Rect>();
  const respawnBoostTrailLength = createSignal(0);
  const respawnBoostTrailFill = new Gradient({
    type: "linear",
    from: () => [0, -respawnBoostTrailLength() + 59.99],
    to: [0, 60],
    stops: [
      {offset: 0, color: green.darken(1).alpha(0)},
      // {offset: 0.75, color: green.darken(0.5).alpha(0.25)},
      {offset: 1, color: green.alpha(1)}
    ]
  });
  camera().add(<Rect
    ref={respawnBoostTrail}
    width={102}
    height={120}
    fill={respawnBoostTrailFill}
    zIndex={-1}
    bottom={() => soloHeroIcon().position().addY(-soloHeroIcon().size().y / 4)}
    // opacity={0}
  />);
  const respawnBoostArrow = createRef<Line>();
  camera().add(<Line
    ref={respawnBoostArrow}
    stroke={green}
    lineWidth={16}
    x={-160}
    points={() => [
      {x: 0, y: respawnTimeToYCoord(6)},
      {x: 0, y: respawnTimeToYCoord(4)}
    ]}
    end={0}
    endArrow={true}
    opacity={0}
    shadowBlur={8}
    shadowColor={green.darken(1)}
  >
    <Txt
      fill={green}
      fontFamily={"Config Medium"}
      fontSize={36}
      left={() => [30, respawnTimeToYCoord(6) + respawnBoostArrow().end() * (respawnTimeToYCoord(5) - respawnTimeToYCoord(6))]}
      text={() => `${(respawnBoostArrow()?.end() * 2).toFixed(1)} Seconds`}>

    </Txt>
  </Line>);
  const respawnBoostDuration = useDuration("respawnBoostDuration");
  yield all(
    respawnBoostArrow().end(1, respawnBoostDuration),
    respawnBoostArrow().opacity(1, 0.5 * respawnBoostDuration),
  );
  yield all(
    soloHeroIcon().position(soloHeroIcon().position().addY(80 * 2), respawnBoostDuration),
    soloHeroIcon().findFirst(is(OwCircularTimer)).timerValue(4, respawnBoostDuration),
    respawnBoostTrailLength(100, respawnBoostDuration * 0.65)
      .to(0, respawnBoostDuration * 0.65, easeOutCubic)
      .do(() => respawnBoostTrail().remove()),
  );
  yield* waitFor(respawnBoostDuration);
  yield* waitUntil("resumeSoloWave");
  yield delay(0.35, soloWaveTimer().opacity(0, 0.5).do(() => soloWaveTimer().remove()));
  yield chain(
    all(
      delay(0.4, slideFadeOut(respawnBoostArrow(), 0.5, Direction.Right)),
      soloHeroIcon().position([soloHeroIcon().position().x, respawnTimeToYCoord(0)], 4, linear)
        .do(() => spawn(slideFadeOut(soloHeroIcon(), 0.5, Direction.Bottom, 0.5, easeOutQuad))),
      soloHeroIcon().findFirst(is(OwCircularTimer)).timerValue(0, 4, linear),
    )
  );

  yield* waitUntil("outro");
  yield* all(
    maxRespawnTimeLine().opacity(0, 0.5),
    camera().findFirst<Txt>((node) => node instanceof Txt && node.text() == "Seconds Until Respawn").opacity(0, 0.5),
    sequence(0.02, ...secondMarkers.reverse().map((marker) => marker.opacity(0, 0.5))),
    delay(0.2, respawnLine().opacity(0, 0.5)),
    delay(0.35, backgroundGrid().start(1, 0.65, easeInCubic)),
  );
  yield* camera().opacity(0, 0.5).do(() => camera().remove());

});
