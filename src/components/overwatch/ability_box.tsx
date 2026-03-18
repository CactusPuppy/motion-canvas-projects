import { Node, Rect, RectProps, initial, signal } from "@motion-canvas/2d";
import { Color, ColorSignal, createSignal, PossibleColor, SignalValue, SimpleSignal } from "@motion-canvas/core";

export interface AbilityBoxProps extends RectProps {
  defaultColor?: SignalValue<PossibleColor>;
  activatedColor?: SignalValue<PossibleColor>;
}

export default class AbilityBox extends Rect {
  @initial("white")
  @signal()
  public declare defaultColor: ColorSignal<this>;

  @initial("#ff7242")
  @signal()
  public declare activatedColor: ColorSignal<this>;

  @initial(0)
  @signal()
  public declare activation: SimpleSignal<number, this>;

  constructor(props: AbilityBoxProps) {
    super({
      width: 150,
      height: 150,
      position: () => {return {x: 0, y: this.activation() * 15}},
      radius: 10,
      fill: () => Color.lerp(this.defaultColor(), this.activatedColor(), this.activation()),
      layout: true,
      alignItems: "center",
      justifyContent: "center",
      ...props
    });
  }
}
