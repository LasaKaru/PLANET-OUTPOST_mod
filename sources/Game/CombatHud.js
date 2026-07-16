import { Game } from './Game.js'
import { Character } from './Character.js'

// The pro-shooter HUD layer: crosshair + hit markers, the bottom-right
// ammo panel with 1-4 weapon slot chips, the bottom-left SUIT/HULL
// integrity bar, and kill-streak banners. One class so every combat
// signal (shoot/hit/kill) lands in one place -- Character.js and
// Enemies.js just call onShoot/onHit/onKill and this renders the feel.
export class CombatHud
{
    // chain window: a kill within this many seconds extends the streak
    static STREAK_WINDOW = 5

    static STREAK_TIERS = {
        2: { label: 'DOUBLE KILL', bonus: 50 },
        3: { label: 'TRIPLE KILL', bonus: 100 },
        4: { label: 'OVERDRIVE', bonus: 150 },
        5: { label: 'RAMPAGE', bonus: 250 },
        8: { label: 'UNSTOPPABLE', bonus: 500 },
    }

    constructor()
    {
        this.game = Game.getInstance()

        this.streak = { count: 0, lastKillAt: -100 }

        this.setHud()
        this.updateAmmo()

        this.game.ticker.events.on('tick', () =>
        {
            this.update()
        }, 14)
    }

    setHud()
    {
        this.hud = {}
        this.hud.crosshair = this.game.domElement.querySelector('.js-crosshair')
        this.hud.hitMarker = this.game.domElement.querySelector('.js-hit-marker')
        this.hud.ammoPanel = this.game.domElement.querySelector('.js-ammo-panel')
        this.hud.ammoWeapon = this.game.domElement.querySelector('.js-ammo-weapon')
        this.hud.ammoMag = this.game.domElement.querySelector('.js-ammo-mag')
        this.hud.ammoReserve = this.game.domElement.querySelector('.js-ammo-reserve')
        this.hud.slots = [...this.game.domElement.querySelectorAll('.js-weapon-slot')]
        this.hud.integrityPanel = this.game.domElement.querySelector('.js-integrity-panel')
        this.hud.integrityLabel = this.game.domElement.querySelector('.js-integrity-label')
        this.hud.integrityFill = this.game.domElement.querySelector('.js-integrity-fill')
        this.hud.streakBanner = this.game.domElement.querySelector('.js-streak-banner')

        // Slot chips double as buttons (mouse/touch)
        this.hud.slots.forEach((slot, index) =>
        {
            slot.addEventListener('click', () =>
            {
                this.game.character?.equipSlot(index)
            })
        })
    }

    // --- Combat signals ---

    onShoot()
    {
        if(!this.hud.crosshair)
            return

        this.hud.crosshair.classList.remove('is-kicking')
        void this.hud.crosshair.offsetWidth
        this.hud.crosshair.classList.add('is-kicking')
    }

    onHit()
    {
        if(!this.hud.hitMarker)
            return

        this.hud.hitMarker.classList.remove('is-active', 'is-kill')
        void this.hud.hitMarker.offsetWidth
        this.hud.hitMarker.classList.add('is-active')
    }

    onKill()
    {
        const now = this.game.ticker.elapsed

        if(now - this.streak.lastKillAt <= CombatHud.STREAK_WINDOW)
            this.streak.count++
        else
            this.streak.count = 1

        this.streak.lastKillAt = now

        // Kill-flavored hit marker
        if(this.hud.hitMarker)
        {
            this.hud.hitMarker.classList.remove('is-active', 'is-kill')
            void this.hud.hitMarker.offsetWidth
            this.hud.hitMarker.classList.add('is-active', 'is-kill')
        }

        const tier = CombatHud.STREAK_TIERS[this.streak.count]
        if(tier)
        {
            this.game.missions?.addCash(tier.bonus)
            this.showBanner(`${tier.label} · +${tier.bonus} CR`)
        }
    }

    showBanner(text)
    {
        if(!this.hud.streakBanner)
            return

        this.hud.streakBanner.textContent = text
        this.hud.streakBanner.classList.remove('is-active')
        void this.hud.streakBanner.offsetWidth
        this.hud.streakBanner.classList.add('is-active')
    }

    // --- Panels ---

    updateAmmo()
    {
        const character = this.game.character
        if(!character || !this.hud.ammoPanel)
            return

        const state = character.getAmmoState()
        const displayName = Character.WEAPON_DISPLAY_NAMES[state.weaponKey] ?? state.weaponKey

        if(this.hud.ammoWeapon)
            this.hud.ammoWeapon.textContent = state.reloading ? 'RELOADING…' : displayName.toUpperCase()

        if(this.hud.ammoMag)
            this.hud.ammoMag.textContent = state.mag ?? '∞'

        if(this.hud.ammoReserve)
            this.hud.ammoReserve.textContent = state.reserve ?? '—'

        this.hud.ammoPanel.classList.toggle('is-reloading', state.reloading)
        this.hud.ammoPanel.classList.toggle('is-empty', state.mag === 0 && !state.reloading)

        this.hud.slots.forEach((slot, index) =>
        {
            const key = Character.WEAPON_SLOTS[index]
            slot.classList.toggle('is-owned', character.weapons.owned.includes(key))
            slot.classList.toggle('is-current', character.weapons.current === key && character.active)
        })
    }

    update()
    {
        const character = this.game.character
        const onFoot = !!character?.active
        const wandering = this.game.inputs.filters.has('wandering')

        // Crosshair only when aiming on foot
        if(this.hud.crosshair)
            this.hud.crosshair.classList.toggle('is-visible', onFoot && wandering)

        // Reload progress doubles as the weapon-name flash; keep text live
        if(character?.reloading.active)
            this.updateAmmo()

        // Integrity: suit on foot, hull while driving
        if(this.hud.integrityPanel && wandering)
        {
            let label, ratio

            if(onFoot)
            {
                label = 'SUIT INTEGRITY'
                ratio = Math.max(0, character.health.current / character.health.max)
            }
            else
            {
                label = 'HULL INTEGRITY'
                const hull = this.game.vehicleHealth
                ratio = hull ? Math.max(0, hull.current / hull.max) : 1
            }

            if(this.hud.integrityLabel)
                this.hud.integrityLabel.textContent = label

            if(this.hud.integrityFill)
            {
                this.hud.integrityFill.style.transform = `scaleX(${ratio})`
                this.hud.integrityFill.classList.toggle('is-low', ratio < 0.3)
            }
        }

        // Streak decay indicator: drop the streak once the window lapses
        if(this.streak.count > 0 && this.game.ticker.elapsed - this.streak.lastKillAt > CombatHud.STREAK_WINDOW)
            this.streak.count = 0
    }
}
