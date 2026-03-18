import { Circle, CircleProps, initial, signal, Txt, TxtProps } from "@motion-canvas/2d";
import { createSignal, PossibleColor, SignalValue, SimpleSignal } from "@motion-canvas/core";

export interface OwCircularTimerProps extends CircleProps {
  timerMax?: SignalValue<number>;
  timerValue?: SignalValue<number>;
  bgColor?: SignalValue<PossibleColor>;
  fgColor?: SignalValue<PossibleColor>;
  txtProps?: TxtProps;
  circleWidth?: SignalValue<number>;
}

export default class OwCircularTimer extends Circle {
  @initial(12)
  @signal()
  public declare readonly timerMax: SimpleSignal<number>;

  @initial(0)
  @signal()
  public declare readonly timerValue: SimpleSignal<number>;

  public constructor(props: OwCircularTimerProps) {
    super({
      stroke: props.bgColor ? props.bgColor : "#aaa",
      size: 320,
      lineWidth: props.circleWidth ?? 32,
      ...props
    });

    if (props.timerMax) this.timerMax = createSignal(props.timerMax);
    if (props.timerValue) this.timerValue = createSignal(props.timerValue);

    this.add(<>
    <Circle
      size={320}
      stroke={props.fgColor ?? "#fff"}
      lineWidth={props.circleWidth ?? 32}
      rotation={-90}
      startAngle={0}
      endAngle={() => this.timerValue() / this.timerMax() * 360}
    />
    <Txt
      text={() => Math.ceil(this.timerValue()).toString(10)}
      fill={"#fff"}
      fontFamily={"Config Monospace"}
      fontSize={132}
      {...props.txtProps}
    />
    </>);
  }
}
