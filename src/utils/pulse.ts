import { Node } from "@motion-canvas/2d";
import { all, createRef, easeOutCubic } from "@motion-canvas/core";


export function* pulse(object: Node, parent?: Node, duration = 0.5, scale = 1.25, timingFunction = easeOutCubic) {
    const clone = object.reactiveClone();
    const toParent = parent ?? object.parent();
    toParent.add(clone);
    clone.zIndex(clone.zIndex() - 1);
    clone.absolutePosition(object.absolutePosition());
    yield* all(
      clone.scale(scale, duration, timingFunction),
      clone.opacity(1, duration * 0.25, timingFunction).to(0, duration * 0.75, timingFunction)
    );
    clone.remove();
}
