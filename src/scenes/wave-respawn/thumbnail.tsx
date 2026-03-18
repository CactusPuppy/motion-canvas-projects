import {Circle, Gradient, Grid, Img, is, Layout, makeScene2D, Node, Rect} from '@motion-canvas/2d';
import {Color, createRef, spawn, Vector2, waitFor, waitUntil} from '@motion-canvas/core';
import { Hero, HeroIcon } from '../../components/HeroIcon';
import { KillfeedEntry } from '../../components/KillfeedEntry';
import Hanaoka_BG from "../../../images/Hanaoka_001.png";
import OwCircularTimer from '../../components/overwatch/ow_circular_timer';
import { green, red, white } from '../../utils/colors';

export default makeScene2D(function* (view) {
  const padding = 36;
  view.add(<Node>
    <Img
    ref={(bgImg) => {
      spawn(bgImg.filters.blur(8, 0));
      spawn(bgImg.filters.saturate(1.35, 0));
    }}
      src={Hanaoka_BG}
      width={view.width()}
      height={view.height()}
      zIndex={-20} />
    <Rect
      width={view.width()}
      height={view.height()}
      fill={"#19191944"}
      zIndex={-15} />
    <Grid
      rotation={-2}
      width={"125%"}
      height={"150%"}
      stroke={"#fff"}
      opacity={0.4}
      spacing={100}
      zIndex={-10}
      lineWidth={2}
    />
    <Node zIndex={-6} cache>
      <Img
        ref={(bgImg) => {
          spawn(bgImg.filters.blur(128, 0));
        }}
        src={Hanaoka_BG}
        width={view.width()}
        height={view.height()}
        zIndex={-20} />
      <Rect
        width={view.width() - padding}
        height={view.height() - padding}
        stroke={"#fff"}
        lineWidth={padding}
        compositeOperation={"destination-in"}
      />
    </Node>
    <Rect
      width={view.width() - padding}
      height={view.height() - padding}
      stroke={"#fff"}
      opacity={0.25}
      lineWidth={padding}
      zIndex={-5}
    />
  </Node>);

  const killfeed = createRef<Layout>();
  view.add(<Layout
  rotation={-2}
    ref={killfeed}
    layout={true}
    direction={"column-reverse"}
    // y={-4.2 * spacing}
    topRight={() => new Vector2(view.width() * 0.5, view.height() * -0.5)}
    padding={padding}
    scale={1.5}
    gap={8}
    alignItems={"end"}
    width={view.width()}
  />);

  killfeed().add(<KillfeedEntry
    ref={(entry) => spawn(entry.animateIn())}
    killerName='Junkrat'
    killerHero={Hero.Junkrat}
    victimName='Marblr'
    victimHero={Hero.Sigma} />);
  killfeed().add(<KillfeedEntry
    ref={(entry) => spawn(entry.animateIn())}
    killerName='Juno'
    killerHero={Hero.Juno}
    victimName='Illari'
    victimHero={Hero.Illari}
  />);
  killfeed().add(<KillfeedEntry
    ref={(entry) => spawn(entry.animateIn())}
    killerName='Mercy'
    killerHero={Hero.Mercy}
    victimName='Ana'
    victimHero={Hero.Ana}
  />);


  const respawnBoostTrailFill = new Gradient({
    type: "linear",
    from: () => [0, -300 + 59.99],
    to: [0, 60],
    stops: [
      {offset: 0.1, color: green.alpha(0)},
      // {offset: 0.75, color: green.darken(0.5).alpha(0.25)},
      {offset: 1, color: green.alpha(1)}
    ]
  });

  const rotationGroup = createRef<Node>();
  const soloHeroIcon = createRef<HeroIcon>();

  view.add(<Node y={100} ref={rotationGroup} rotation={-2}>
    <OwCircularTimer
      bgColor={white.darken(1).alpha(0.35)}
      fgColor={white}
      position={[0, -450]}
      timerMax={6}
      timerValue={2.5}
      txtProps={{fontSize: 180}}
      scale={0.85} />
    {/* Juno Hero Icon */}
    <HeroIcon
      scale={2}
      hero={Hero.Illari}
      position={() => [0, -100]}
      size={96}
      isFlat={true}
      cache
    >
      <Rect
        size={96}
        fill={new Color("#b7a88e").darken(2).alpha(0.85)}
        compositeOperation={"destination-over"}
      />
      <Rect
        size={96}
        fill={new Color("#000").alpha(0.5)}
      />
      <Rect
        size={96}
        stroke={"#b7a88e"}
        lineWidth={8}
        radius={8}
        shadowColor={new Color("#b7a88e").saturate(0.75).darken()}
        shadowBlur={32}
      />
      <OwCircularTimer
        bgColor={red.alpha(0.5)}
        scale={0.17}
        timerMax={12}
        timerValue={9.5}
        opacity={0.8}
        circleWidth={36}
        txtProps={{ fontSize: 160 }} />
    </HeroIcon>
    {/* Ana Hero Icon */}
    <HeroIcon
      scale={2}
      hero={Hero.Ana}
      position={() => [220, -100]}
      size={96}
      isFlat={true}
      cache
    >
      <Rect
        size={96}
        fill={new Color("#6e89b1").darken(2).alpha(0.85)}
        compositeOperation={"destination-over"}
      />
      <Rect
        size={96}
        fill={new Color("#000").alpha(0.5)}
      />
      <Rect
        size={96}
        stroke={"#6e89b1"}
        lineWidth={8}
        radius={8}
        shadowColor={new Color("#6e89b1").saturate(0.75).darken()}
        shadowBlur={32}
      />
      <OwCircularTimer
        bgColor={red.alpha(0.5)}
        scale={0.17}
        timerMax={12}
        timerValue={9.5}
        opacity={0.8}
        circleWidth={36}
        txtProps={{ fontSize: 160 }} />
    </HeroIcon>
    {/* Sigma Hero Icon */}
    <HeroIcon
      ref={soloHeroIcon}
      scale={2}
      hero={Hero.Sigma}
      position={() => [-220, 500]}
      size={96}
      isFlat={true}
      cache
    >
      <Rect
        size={96}
        fill={new Color("#94a0a5").darken(2).alpha(0.85)}
        compositeOperation={"destination-over"}
      />
      <Rect
        size={96}
        fill={new Color("#000").alpha(0.5)}
      />
      <Rect
        size={96}
        stroke={"#94a0a5"}
        lineWidth={8}
        radius={8}
        shadowColor={new Color("#94a0a5").saturate(0.75).darken()}
        shadowBlur={32}
      />
      <OwCircularTimer
        bgColor={red.alpha(0.5)}
        scale={0.17}
        timerMax={12}
        timerValue={3.5}
        opacity={0.8}
        circleWidth={36}
        txtProps={{ fontSize: 160 }} />
    </HeroIcon>
  </Node>);

  rotationGroup().add(<Rect
    width={soloHeroIcon().size().x * 2}
    height={60 + 400}
    fill={respawnBoostTrailFill}
    zIndex={-1}
    bottom={() => soloHeroIcon().position().addY(-soloHeroIcon().size().y / 4)}
  />);

  yield* waitFor(1);
});
