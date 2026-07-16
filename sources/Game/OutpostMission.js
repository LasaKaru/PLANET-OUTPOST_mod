import { Game } from './Game.js'

// A standalone combat objective ("Secure the Outpost"), shown in its own
// HUD panel. Missions.js's mission-type system (checkpoints/collect/
// delivery/taxi/stunt/rampage) has no "kill N enemies" type, and retrofitting
// one touches a dozen branch points there -- this tracks the same kills
// progress DailyChallenge.js already reads, entirely standalone, so it can't
// collide with an active regular mission's own HUD panel.
export class OutpostMission
{
    constructor()
    {
        this.game = Game.getInstance()
        this.target = 6
        this.completed = localStorage.getItem('planetOutpost.outpostMissionDone') === 'true'
        this.baseline = this.completed ? 0 : (this.game.achievements.groups.get('kills')?.progress ?? 0)

        this.setHud()
        this.updateHud()

        this.game.ticker.events.on('tick', () =>
        {
            this.update()
        }, 20)
    }

    setHud()
    {
        this.hud = {}
        this.hud.panel = this.game.domElement.querySelector('.js-outpost-mission-panel')
        this.hud.progress = this.game.domElement.querySelector('.js-outpost-mission-progress')
    }

    get progress()
    {
        const current = this.game.achievements.groups.get('kills')?.progress ?? 0
        return Math.max(0, Math.min(this.target, current - this.baseline))
    }

    update()
    {
        if(this.completed)
            return

        if(this.progress >= this.target)
            this.complete()
        else
            this.updateHud()
    }

    updateHud()
    {
        if(!this.hud.panel || this.completed)
            return

        this.hud.panel.classList.remove('is-hidden')

        if(this.hud.progress)
            this.hud.progress.textContent = `(${this.progress}/${this.target})`
    }

    complete()
    {
        this.completed = true
        localStorage.setItem('planetOutpost.outpostMissionDone', 'true')
        this.game.missions.addCash(500)
        this.hud.panel?.classList.add('is-hidden')

        this.game.notifications.show(
            /* html */`
                <div class="top">
                    <div class="title">🛰️ Outpost secured!</div>
                </div>
                <div class="bottom">
                    <div class="description">+500 CR</div>
                </div>
            `,
            'mission',
            5,
            null,
            'outpost-mission-done'
        )
    }
}
