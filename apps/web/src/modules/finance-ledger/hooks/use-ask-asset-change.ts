import { useAddAssetCostMutation, useChangeAssetLifeMutation, useDisposeAssetMutation, useImpairAssetMutation, useMoveAssetMutation, usePutAssetInUseMutation, useRestoreAssetMutation, useRevalueAssetMutation } from "../api/ledger-api";
import type { ChangeStep } from "../lib/assets";

/** Each kind of request has its own address and key; the form is the same. */
export function useAskAssetChange(step: ChangeStep) {
  const costs = useAddAssetCostMutation(); const use = usePutAssetInUseMutation(); const life = useChangeAssetLifeMutation(); const revalue = useRevalueAssetMutation(); const impair = useImpairAssetMutation(); const restore = useRestoreAssetMutation(); const dispose = useDisposeAssetMutation(); const move = useMoveAssetMutation();
  const [ask, asking] = { costs, "put-in-use": use, life, revalue, impair, restore, dispose, move }[step];
  return { ask, busy: asking.isLoading };
}
