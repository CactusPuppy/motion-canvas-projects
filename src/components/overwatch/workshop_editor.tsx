import { initial, Layout, LayoutProps, Rect, RectProps, signal, TxtProps } from "@motion-canvas/2d";
import { Color, PossibleColor, SignalValue, SimpleSignal } from "@motion-canvas/core";

export enum WorkshopHighlightColor {
  Orange = "#e65e17",
  LightBlue = "#b0cef7",
  Background = "#1b2027",
  Yellow = "#edd58c",
}

export interface BlockProps extends RectProps {
  disabled?: boolean;

  highlightColor?: PossibleColor;

  content?: TxtProps;
}

export class Block extends Rect {
  public constructor(props: BlockProps) {
    super({
      fill: new Color(WorkshopHighlightColor.Background),
      layout: true,
      direction: "row",
      padding: 2,
      radius: 4,
      ...props,
    });

    
  }
}
