import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { apiFetch, errorMessage } from '../api.js'
import ShopOpeningHours from '../components/ShopOpeningHours.jsx'
import ShopProducts from '../components/ShopProducts.jsx'

// Detail of a partner shop: information and opening hours (US-C05), click & collect articles (US-C07)
export default function ShopPage() {
    const { id } = useParams()
    const [shop, setShop] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let active = true

        // A pending or refused shop answers 404, like an unknown one
        apiFetch(`/api/v1/shops/${id}`)
            .then((response) => {
                if (!response.ok) throw new Error(errorMessage(response.status))
                return response.json()
            })
            .then((data) => {
                if (active) setShop(data)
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
    }, [id])

    return (
        <section className="section">
            <p>
                <Link to="/">← Tous les commerces</Link>
            </p>
            {loading && <p className="muted">Chargement du commerce...</p>}
            {error && <p className="msg-error" role="alert">{error}</p>}
            {shop && (
                <>
                    <span className="badge">{shop.category}</span>
                    <h1 className="page-title">{shop.name}</h1>
                    <p className="page-subtitle">{shop.address}</p>
                    {shop.description && <p>{shop.description}</p>}
                    <ShopOpeningHours key={`hours-${id}`} shopId={id} />
                    <ShopProducts key={id} shopId={id} />
                </>
            )}
        </section>
    )
}