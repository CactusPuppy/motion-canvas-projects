import { Layout, LayoutProps, signal, Rect } from "@motion-canvas/2d";
import { ColorSignal, createSignal, PossibleColor, SignalValue, SimpleSignal } from "@motion-canvas/core";


enum OverwatchHealthBar {
  HEALTH = "#ffffff",
  ARMOR = "#fe8514",
  SHIELDS = "#0cdcff"
}

export interface HealthbarProps extends LayoutProps {
  health: SignalValue<number>;
  shields?: SignalValue<number>;
  armor?: SignalValue<number>;

  username: SignalValue<string>;
  usernameHighlight?: SignalValue<PossibleColor>;
}

export default class Healthbar extends Layout {
  @signal()
  public declare readonly health: SimpleSignal<number>;

  public constructor(props: HealthbarProps) {
    super({
      layout: true,
      direction: "row",
      padding: 2,
      ...props,
    });

    this.health = createSignal(props.health);


  }
}
