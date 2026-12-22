export const KEY_EVENTS = {
  book_call_click: "Book a call clicks",
  form_submit: "Form submissions",
  chatbot_open: "Chatbot opens",
  video_play: "Briefing video opens",
  video_start: "YouTube video starts",
  outbound_click: "Outbound link clicks",
  email_click: "Email link clicks",
  file_download: "File downloads",
} as const;

export type KeyEventName = keyof typeof KEY_EVENTS;

export const KEY_EVENT_NAMES = Object.keys(KEY_EVENTS) as KeyEventName[];
