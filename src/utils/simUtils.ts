import { type ActionType } from '../components/SimProcessing'
import i18n from '../i18n'

export const getActionLabel = (action: ActionType): string => {
  const actionMap: Record<ActionType, string> = {
    'CUT': i18n.t('sim.processing.actions.cut'),
    'UNLOCK': i18n.t('sim.processing.actions.unlock'),
    'REISSUE': i18n.t('sim.processing.actions.reissue'),
    'CANCEL': i18n.t('sim.processing.actions.cancel'),
    '': '',
  }
  return actionMap[action] || action
}
