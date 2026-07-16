import { Game } from './Game.js'
import { Character } from './Character.js'

// Top-right status pills (SOLO/room, DRIVING vs camera perspective,
// DAY/NIGHT) -- a readout of state that already exists elsewhere
// (Multiplayer.js, Character.js, DayCycles.js), not a new state machine.
// The perspective pill doubles as a shortcut for the existing G/C toggles.
export class ModeBar
{
    constructor()
    {
        this.game = Game.getInstance()
        this.setHud()

        this.game.ticker.events.on('tick', () =>
        {
            this.update()
        }, 14)
    }

    setHud()
    {
        this.hud = {}
        this.hud.multiplayer = this.game.domElement.querySelector('.js-modebar-multiplayer')
        this.hud.perspective = this.game.domElement.querySelector('.js-modebar-perspective')
        this.hud.day = this.game.domElement.querySelector('.js-modebar-day')

        this.hud.multiplayer?.addEventListener('click', () =>
        {
            this.game.menu.open('multiplayer')
        })

        this.hud.perspective?.addEventListener('click', () =>
        {
            if(this.game.character?.active)
                this.game.character.toggleCameraMode()
            else
                this.game.character?.toggleVehicle()
        })
    }

    update()
    {
        if(this.hud.multiplayer)
        {
            const connected = this.game.server?.connected
            this.hud.multiplayer.textContent = connected ? this.game.multiplayer.room.toUpperCase() : 'SOLO'
        }

        if(this.hud.perspective)
        {
            const onFoot = !!this.game.character?.active
            const firstPerson = this.game.character?.cameraMode === Character.CAMERA_FIRST_PERSON
            this.hud.perspective.textContent = onFoot ? (firstPerson ? '1ST PERSON' : '3RD PERSON') : 'DRIVING'
        }

        if(this.hud.day)
        {
            const progress = this.game.dayCycles?.progress ?? 0
            const isDay = progress < 0.2 || progress > 0.85
            this.hud.day.textContent = isDay ? 'DAY' : 'NIGHT'
        }
    }
}
