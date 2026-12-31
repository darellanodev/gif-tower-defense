export class StateManager {
  static STATE_MENU_MAIN = 0
  static STATE_MENU_SURVIVAL = 1
  static STATE_PLAY_SURVIVAL = 2
  static STATE_PLAY_SURVIVAL_PAUSE = 3
  static STATE_PLAY_SURVIVAL_GAME_OVER = 4
  static STATE_EDITOR = 5
  static STATE_PLAY_SURVIVAL_CONFIRM_EXIT = 6

  static #instance: StateManager | null = null
  #state: number
  #stateBeforeExit: number = StateManager.STATE_PLAY_SURVIVAL
  constructor(initialState: number) {
    if (StateManager.#instance !== null) {
      throw new Error(
        'StateManager is a singleton class, use getInstance to get the instance',
      )
    }
    this.#state = initialState

    // assign the singleton instance
    StateManager.#instance = this
  }

  static getInstance(initialState: number) {
    if (StateManager.#instance === null) {
      StateManager.#instance = new StateManager(initialState)
    }
    return StateManager.#instance
  }

  setPlay() {
    this.#state = StateManager.STATE_PLAY_SURVIVAL
  }

  setMenuSurvival() {
    this.#state = StateManager.STATE_MENU_SURVIVAL
  }

  setMenuMain() {
    this.#state = StateManager.STATE_MENU_MAIN
  }

  setEditor() {
    this.#state = StateManager.STATE_EDITOR
  }

  setPause() {
    this.#state = StateManager.STATE_PLAY_SURVIVAL_PAUSE
  }

  setGameOver() {
    this.#state = StateManager.STATE_PLAY_SURVIVAL_GAME_OVER
  }

  // the game stops until the player answers if he wants to leave the level
  askToExit() {
    this.#stateBeforeExit = this.#state
    this.#state = StateManager.STATE_PLAY_SURVIVAL_CONFIRM_EXIT
  }

  // back to the game, paused if it was paused before
  cancelExit() {
    this.#state = this.#stateBeforeExit
  }

  isConfirmingExit() {
    return this.#state === StateManager.STATE_PLAY_SURVIVAL_CONFIRM_EXIT
  }

  isPlaying() {
    return this.#state === StateManager.STATE_PLAY_SURVIVAL
  }

  isEditor() {
    return this.#state === StateManager.STATE_EDITOR
  }

  isGameOver() {
    return this.#state === StateManager.STATE_PLAY_SURVIVAL_GAME_OVER
  }

  isPaused() {
    return this.#state === StateManager.STATE_PLAY_SURVIVAL_PAUSE
  }

  get state() {
    return this.#state
  }
}
