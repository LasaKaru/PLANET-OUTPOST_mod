import { Game } from './Game.js'

// Four survival resources shown in the top-left HUD, alongside credits.
// Collection is deliberately simple this round: drone kills drop metal +
// energy, alien eggs (World/Eggs.js) drop bio-matter + data cores. There's
// no spending/crafting yet -- this is collection + display only, a
// foundation for a future crafting/base-building pass.
export class Inventory
{
    constructor()
    {
        this.game = Game.getInstance()

        this.state = this.load()

        this.setHud()
        this.updateHud()
    }

    load()
    {
        let saved = {}
        try { saved = JSON.parse(localStorage.getItem('planetOutpost.resources')) ?? {} }
        catch { saved = {} }

        return {
            metal: saved.metal ?? 0,
            energy: saved.energy ?? 0,
            bioMatter: saved.bioMatter ?? 0,
            dataCores: saved.dataCores ?? 0,
            dronesDown: saved.dronesDown ?? 0,
        }
    }

    save()
    {
        localStorage.setItem('planetOutpost.resources', JSON.stringify(this.state))
    }

    setHud()
    {
        this.hud = {}
        this.hud.metal = this.game.domElement.querySelector('.js-resource-metal')
        this.hud.energy = this.game.domElement.querySelector('.js-resource-energy')
        this.hud.bioMatter = this.game.domElement.querySelector('.js-resource-bio-matter')
        this.hud.dataCores = this.game.domElement.querySelector('.js-resource-data-cores')
        this.hud.dronesDown = this.game.domElement.querySelector('.js-resource-drones-down')
    }

    add(type, amount)
    {
        this.state[type] = (this.state[type] ?? 0) + amount
        this.save()
        this.updateHud()
    }

    onDroneKilled()
    {
        this.add('metal', 1 + Math.floor(Math.random() * 2))
        this.add('energy', Math.random() < 0.6 ? 1 : 0)
        this.state.dronesDown += 1
        this.save()
        this.updateHud()
    }

    onEggFound()
    {
        this.add('bioMatter', 3 + Math.floor(Math.random() * 3))
        this.add('dataCores', 1)
    }

    updateHud()
    {
        if(this.hud.metal)
            this.hud.metal.textContent = this.state.metal
        if(this.hud.energy)
            this.hud.energy.textContent = this.state.energy
        if(this.hud.bioMatter)
            this.hud.bioMatter.textContent = this.state.bioMatter
        if(this.hud.dataCores)
            this.hud.dataCores.textContent = this.state.dataCores
        if(this.hud.dronesDown)
            this.hud.dronesDown.textContent = this.state.dronesDown
    }
}
