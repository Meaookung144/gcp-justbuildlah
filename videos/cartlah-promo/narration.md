# CartLah — 3-min promo narration (voice: ElevenLabs "Laurel", eleven_v4)

S1 Hook
Six cartons of oat milk. Eighteen dollars fifty. The cheapest price on the page. Easy choice, right? ... Not quite.

S2 Problem
In Singapore, the sticker price is rarely what you pay. Shipping appears at checkout. Packs quietly shrink. And allergens hide in the fine print.

S3 Meet CartLah
Meet CartLah: a private AI shopping agent for Singapore, built with Gemini 4 on Google Cloud. It checks the full cost before you choose, in five clear steps.

S4 Private Vault
It starts with your Private Vault. Only your allergies, diet, and budget are sent to the cloud. Your name, plus sixty-five number, HDB block, and postal code stay in your browser. Zero personal data leaves your device.

S5 Search
Now pick a shop. Let's try the oat milk restock. Gemini 4 reads what you need, and CartLah lines up offers from Shopee, Lazada, FairPrice, and Amazon. In this demo, those are sample listings.

S6 Traps
Here's where it gets interesting. Shopee's eighteen-fifty deal adds eight forty-nine in shipping, and it's only three cartons, not six. Lazada's oat milk contains skimmed cow's milk powder, so your Vault blocks it. FairPrice adds almost six dollars in fees.

S7 Winner
And the winner? Amazon, with the highest sticker at twenty-seven ninety. With a two-dollar voucher and free delivery, it lands at twenty-five ninety. Just four thirty-two a litre.

S8 How we checked
You don't have to take an AI's word for the math. A deterministic Python verifier checks every price, unit cost, and ingredient, and shows you the script, the output, and every trap it caught.

S9 AP2 mandate + tamper
Ready to buy? CartLah locks the exact item and total in a signed AP2 mandate that expires in five minutes. If a checkout tries to sneak on five extra dollars, the server refuses. HTTP four-oh-nine. Payment blocked.

S10 WebMCP + Google Pay TEST
Approve the real total, and WebMCP fills just six delivery fields, right inside your browser. Finish with a Google Pay test checkout, and you get a signed record. In this demo, nothing is charged and no order is placed.

S11 CTA
Oat milk, baby laundry, protein tubs. CartLah shows the real cost before you pay. Try it live on Google Cloud Run. CartLah. Caught before you pay.
