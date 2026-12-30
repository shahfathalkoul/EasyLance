import { auth } from '@/auth'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import Pitch from '@/lib/models/Pitch'
import { ensureSessionScope } from '@/lib/scope'
import { buildWhatsAppUrl, formatWhatsAppDigits } from '@/lib/whatsapp'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { pitchId: string; phone: string }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { pitchId, phone } = body
  if (!pitchId || !phone) return NextResponse.json({ error: 'pitchId and phone required' }, { status: 400 })

  await connectDB()
  const scope = await ensureSessionScope(session.user.id)
  const pitch = await Pitch.findOne({ _id: pitchId, orgId: scope.orgId })
  if (!pitch) return NextResponse.json({ error: 'Pitch not found' }, { status: 404 })

  // Use the short WhatsApp version if available, otherwise trim the email pitch
  const message = pitch.whatsappMsg
    || (pitch.emailBody ?? pitch.fullProposal ?? '').slice(0, 1000)

  const cleanPhone = formatWhatsAppDigits(phone)
  const waUrl = buildWhatsAppUrl(phone, message)
  if (!waUrl) return NextResponse.json({ error: 'Invalid phone number for WhatsApp' }, { status: 400 })

  // Mark whatsapp as ready in pitch
  await Pitch.findByIdAndUpdate(pitchId, {
    $set: { 'sentChannels.whatsapp': { sentAt: new Date(), status: 'ready' } }
  })

  return NextResponse.json({ waUrl, message, phone: cleanPhone })
}
