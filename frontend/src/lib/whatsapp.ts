import { profile } from '../data/profile'

/** Opens a WhatsApp chat with the text already written; the sender can change it before sending. */
export const whatsappLink = (text: string) => `https://wa.me/${profile.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

export const projectChat = whatsappLink("Hi Hashir, I saw your portfolio and I'd like to talk about a project.\n\nProject: \nWhat it should do: \nTimeline: ")
