import mongoose from 'mongoose'
import Client from '@/lib/models/Client'

/**
 * Resolves an existing Client for a pitch, or creates one in the user's workspace
 * so pitching/messaging a lead directly from /discover automatically adds it to /clients.
 */
export async function ensureClientForPitch(
  clientData: Record<string, any>,
  userId: string,
  orgId: string
): Promise<mongoose.Types.ObjectId | undefined> {
  const rawId = clientData._id ?? clientData.clientId
  if (typeof rawId === 'string' && mongoose.isValidObjectId(rawId)) {
    const owned = await Client.exists({ _id: rawId, orgId })
    if (owned) return new mongoose.Types.ObjectId(rawId)
  }

  const businessName = typeof clientData.businessName === 'string'
    ? clientData.businessName.trim().slice(0, 200)
    : ''
  if (!businessName) return undefined

  const location = typeof clientData.location === 'string' ? clientData.location.trim().slice(0, 300) : undefined
  const googleMapsUrl = typeof clientData.googleMapsUrl === 'string' ? clientData.googleMapsUrl.trim().slice(0, 500) : undefined

  const dupeFilter = googleMapsUrl
    ? { orgId, googleMapsUrl }
    : { orgId, businessName, ...(location ? { location } : {}) }

  const existing = await Client.findOne(dupeFilter).select('_id').lean<{ _id: mongoose.Types.ObjectId } | null>()
  if (existing?._id) return existing._id

  const rawSocials = (typeof clientData.socials === 'object' && clientData.socials !== null ? clientData.socials : {}) as Record<string, unknown>
  const socials = Object.fromEntries(
    ['linkedin', 'instagram', 'facebook', 'twitter', 'youtube', 'whatsapp']
      .map(k => [k, typeof rawSocials[k] === 'string' ? rawSocials[k].trim().slice(0, 500) : undefined])
      .filter(([, v]) => !!v)
  )

  const detectedGaps = Array.isArray(clientData.detectedGaps)
    ? clientData.detectedGaps.slice(0, 20).filter((g: unknown): g is string => typeof g === 'string' && g.trim().length > 0).map((g: string) => g.trim().slice(0, 100))
    : []

  const created = await Client.create({
    userId,
    orgId,
    businessName,
    ...(typeof clientData.industry === 'string' && clientData.industry.trim() ? { industry: clientData.industry.trim().slice(0, 200) } : {}),
    ...(location ? { location } : {}),
    ...(typeof clientData.website === 'string' && clientData.website.trim() ? { website: clientData.website.trim().slice(0, 500) } : {}),
    ...(typeof clientData.websiteLive === 'boolean' ? { websiteLive: clientData.websiteLive } : {}),
    ...(typeof clientData.email === 'string' && clientData.email.trim() ? { email: clientData.email.trim().slice(0, 320) } : {}),
    ...(typeof clientData.phone === 'string' && clientData.phone.trim() ? { phone: clientData.phone.trim().slice(0, 40) } : {}),
    ...(Object.keys(socials).length > 0 ? { socials } : {}),
    detectedGaps,
    source: 'scraped',
    status: 'pitched',
    ...(typeof clientData.opportunityScore === 'number' && Number.isFinite(clientData.opportunityScore) ? { opportunityScore: Math.min(Math.max(clientData.opportunityScore, 0), 100) } : {}),
    ...(typeof clientData.rating === 'number' && Number.isFinite(clientData.rating) ? { rating: Math.min(Math.max(clientData.rating, 0), 5) } : {}),
    ...(typeof clientData.reviewCount === 'number' && Number.isFinite(clientData.reviewCount) ? { reviewCount: Math.max(clientData.reviewCount, 0) } : {}),
    ...(googleMapsUrl ? { googleMapsUrl } : {}),
  })

  return created._id as mongoose.Types.ObjectId
}
