import { parseUniversalNamedExpressions } from "./universal-named-expressions";
import {
  assertCanonicalUniversalConfigKeys,
  UniversalVariableKeyFormat,
  variableKeyFormatFor,
} from "./universal-variable-keys";

/** Use current input names in the editor when the formula's own keys are compatible. */
export function variableKeyFormatForEditing(
  config: Parameters<typeof assertCanonicalUniversalConfigKeys>[0],
): UniversalVariableKeyFormat {
  if (variableKeyFormatFor(config) === UniversalVariableKeyFormat.CanonicalAlphanumeric)
    return UniversalVariableKeyFormat.CanonicalAlphanumeric;
  const candidate = { ...config, variableKeyFormat: UniversalVariableKeyFormat.CanonicalAlphanumeric };
  try {
    assertCanonicalUniversalConfigKeys(candidate);
    parseUniversalNamedExpressions(candidate);
    return UniversalVariableKeyFormat.CanonicalAlphanumeric;
  } catch {
    return UniversalVariableKeyFormat.LegacyDotted;
  }
}
