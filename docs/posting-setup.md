# Connect YouTube (once, about 15 minutes, on a computer)

Never paste these values into a chat or a file. This repository is public. They go only into GitHub secrets.

**1. Turn on the YouTube service**
1. Open https://console.cloud.google.com with the Google account that owns the channel. Create a project called `How It Fails`. No payment card is needed.
2. Open https://console.cloud.google.com/apis/library/youtube.googleapis.com and press **Enable**.

**2. Describe the app**
1. Open https://console.cloud.google.com/auth/overview and press **Get started**.
2. App name `How It Fails uploader`, your own email, audience **External**. Finish.
3. Open **Branding**. Home page: `https://github.com/khaziashwaq/ytshortsgenerator`. Privacy policy: `https://github.com/khaziashwaq/ytshortsgenerator/blob/claude/beautiful-fermi-sgy06m/docs/privacy.md`. Authorized domain: `github.com`. Save.
4. Open **Audience** and press **Publish app**, so it says **In production**. If it stays on "Testing", the sign-in stops working every 7 days.

**3. Make the key**
1. Open **Clients**, then **Create client**. Type: **Web application**.
2. Under **Authorized redirect URIs** add exactly `https://developers.google.com/oauthplayground`
3. Create it. Keep the **Client ID** and **Client secret** open in that tab.

**4. Sign in once**
1. Open https://developers.google.com/oauthplayground
2. Press the gear (top right), tick **Use your own OAuth credentials**, and paste the Client ID and Client secret.
3. In the box on the left ("Input your own scopes") paste this line, then press **Authorize APIs**:
   `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly`
4. Pick the **How It Fails** channel. Google warns that the app is not verified. That is your own app: press **Advanced**, then continue, and allow both permissions.
5. Press **Exchange authorization code for tokens**. Copy the **Refresh token**.

**5. Save the three values in GitHub**
Open https://github.com/khaziashwaq/ytshortsgenerator/settings/secrets/actions and press **New repository secret** three times:

| Name | Value |
|---|---|
| `YT_CLIENT_ID` | Client ID |
| `YT_CLIENT_SECRET` | Client secret |
| `YT_REFRESH_TOKEN` | Refresh token |

To cut access at any time: https://myaccount.google.com/connections

## How posting works
`data/posting.json` lists the posts. Add `{ "id": "<video folder>", "state": "approved", "publishAt": "<time in UTC>" }` once it passes every check, then push (the owner handed over approval on 1 Jan 2027). GitHub makes the video, uploads it as scheduled and writes back `scheduled`, `posted` or an `error`. Use `"publishAt": "private"` to upload a video that only the owner can see. `rehearsal` makes and checks a video without uploading it. A title already on the channel is never uploaded twice. `madeForKids` must be the owner's own answer.
