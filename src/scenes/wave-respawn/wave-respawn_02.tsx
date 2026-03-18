import { makeScene2D } from '@motion-canvas/2d';
import { Color, createRef, linear, waitUntil } from '@motion-canvas/core';
import OwCircularTimer from '../../components/overwatch/ow_circular_timer';


const orange = new Color("#f9991c");

export default makeScene2D(function* (view) {
  const videoTimer = createRef<OwCircularTimer>();

  view.add((<OwCircularTimer
    ref={videoTimer}
    timerMax={60}
    timerValue={60}
    fgColor={orange}
    bgColor={orange.desaturate(2).darken(2).alpha(0.35)} />));

  yield* waitUntil("video-timer-start");

  yield* videoTimer().timerValue(0, 60, linear);

  yield* videoTimer().opacity(0, 1.5).do(() => videoTimer().remove());
});
