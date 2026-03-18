import { Layout, Node } from "@motion-canvas/2d";
import { Direction, Origin, Vector2, all, easeInCubic, easeOutCubic, useLogger } from "@motion-canvas/core";

export function* slideFadeIn(object: Node, duration = 0.75, direction = Direction.Bottom, initialDisplacement = 25, finalOpacity = 1, timingFunction = easeOutCubic) {
  object.position(object.position().add(new Vector2(2, 2).getOriginOffset(direction).scale(initialDisplacement)));
  object.opacity(0);

  yield* all(
    object.position(object.position().add(new Vector2(2, 2).getOriginOffset(direction).scale(-1 * initialDisplacement)), duration, timingFunction),
    object.opacity(finalOpacity, duration, timingFunction)
  );
}

export function* slideFadeOut(object: Layout, duration = 0.75, direction = Direction.Bottom, initialDisplacement = 0.25, timingFunction = easeInCubic) {
  const logger = useLogger();
  logger.debug(object.position().add(object.size().getOriginOffset(direction).scale(initialDisplacement)).toString());

  yield* all(
    object.position(object.position().add(object.size().getOriginOffset(direction).scale(initialDisplacement)), duration, timingFunction),
    object.opacity(0, duration, timingFunction)
  );
}
