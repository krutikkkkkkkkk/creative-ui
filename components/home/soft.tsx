/* The hero's frame: a hairline around a live plate or a block, on the card colour. Flat, with a
   small squircle corner and no shadow, so the hero is drawn with the same rules as the ruled
   sections under it (their parts are in components/home/sheet.tsx). What sits inside a frame
   (a plate, a button) takes a smaller radius, so the corners stay concentric. */
export const FRAME = "squircle rounded-[32px] border border-foreground/15 bg-card"
