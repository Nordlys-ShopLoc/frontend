import { useEffect, useState } from 'react'
import { apiFetch, errorMessage } from '../api.js'
import './ShopOpeningHours.css'

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// "08:00:00" -> "08:00"
const short = (time) => time.slice(0, 5)

// Day (1 = Monday ... 7 = Sunday) and time "HH:MM" in Lille, whatever the time zone of the visitor
function nowInParis() {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Paris',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(new Date())
    const value = (type) => parts.find((part) => part.type === type).value
    return { day: WEEKDAYS.indexOf(value('weekday')) + 1, time: `${value('hour')}:${value('minute')}` }
}

// US-C05: opening hours of a partner shop, with today highlighted and an open / closed badge
export default function ShopOpeningHours({ shopId }) {
    const [hours, setHours] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let active = true

        apiFetch(`/api/v1/shops/${shopId}/opening-hours`)
            .then((response) => {
                if (!response.ok) throw new Error(errorMessage(response.status))
                return response.json()
            })
            .then((data) => {
                if (active) setHours(data)
            })
            .catch((err) => {
                if (active) setError(err instanceof TypeError ? errorMessage(0) : err.message)
            })
            .finally(() => {
                if (active) setLoading(false)
            })

        return () => {
            active = false
        }
    }, [shopId])

    const now = nowInParis()
    const openNow = hours.some((slot) => slot.dayOfWeek === now.day
        && short(slot.opensAt) <= now.time && now.time < short(slot.closesAt))

    return (
        <section className="section">
            <h2 className="page-title">Horaires d'ouverture</h2>

            {loading && <p className="muted">Chargement des horaires...</p>}
            {error && <p className="msg-error" role="alert">{error}</p>}
            {!loading && !error && hours.length === 0 && <p className="muted">Horaires non renseignés.</p>}

            {!loading && !error && hours.length > 0 && (
                <div className="card shop-hours">
          <span className={`badge ${openNow ? 'badge-success' : 'badge-error'}`}>
            {openNow ? 'Ouvert en ce moment' : 'Fermé en ce moment'}
          </span>

                    <ul className="list">
                        {DAYS.map((label, index) => {
                            const day = index + 1
                            const slots = hours.filter((slot) => slot.dayOfWeek === day)
                            const today = day === now.day

                            return (
                                <li
                                    key={day}
                                    className={today ? 'shop-hours-day today' : 'shop-hours-day'}
                                    aria-current={today ? 'date' : undefined}
                                >
                                    <span>{today ? `${label} (aujourd'hui)` : label}</span>
                                    {slots.length === 0 ? (
                                        <span className="shop-hours-closed">Fermé</span>
                                    ) : (
                                        <span className="shop-hours-slots">
                      {slots.map((slot) => (
                          <span key={slot.opensAt}>{short(slot.opensAt)}–{short(slot.closesAt)}</span>
                      ))}
                    </span>
                                    )}
                                </li>
                            )
                        })}
                    </ul>
                </div>
            )}
        </section>
    )
}