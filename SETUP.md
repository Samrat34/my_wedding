# Setup: wishes + photos wall (Google Sheets + Drive + GitHub Pages)

## Part 1: Google side (about 5 minutes)

1. Go to https://sheets.google.com and create a new blank sheet. Name it "Wedding Wishes".
2. In the sheet: **Extensions > Apps Script**.
3. Delete the sample code. Paste everything from `apps-script/Code.gs`. Click Save.
4. In the toolbar function picker choose **authorize**, then click **Run**.
   Google will ask for permission (Sheets + Drive). Click Advanced > "Go to project (unsafe)" > Allow.
   This is normal for your own scripts. It creates the "Wishes" tab and a Drive folder
   called "Mehedi & Lija Wedding Memories" where guest photos will be stored.
5. Click **Deploy > New deployment**. Click the gear > **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   Click Deploy and copy the **Web app URL** (ends with `/exec`).

## Part 2: Connect it to the website

Open `js/config.js` and paste the URL:

    wishApiUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",

## Part 3: Put it on GitHub

1. Create a repository on github.com (for example `wedding`), set it to Public.
2. Upload ALL files and folders from this project (index.html, css, js, demo ...).
3. Repository **Settings > Pages**. Source: "Deploy from a branch", Branch: `main`, folder `/ (root)`. Save.
4. After about a minute your site is live at:
       https://YOUR-USERNAME.github.io/wedding/
5. Put that link in `siteUrl` in `js/config.js` too.

## Moderation

- Wishes without a photo appear immediately.
- Posts with a photo wait for you. In the sheet, click the link in the **PhotoLink** column to look at the photo,
  then type **YES** in the **Approved** column to show it on the website.
- To remove a post: delete the row, then delete the photo from the Drive folder "Mehedi & Lija Wedding Memories".
- To change the rules, edit `AUTO_APPROVE_TEXT` / `AUTO_APPROVE_PHOTOS` at the top of `Code.gs`.

## If you change Code.gs later

Always use Deploy > Manage deployments > pencil icon > Version: **New version** > Deploy.
The URL stays the same.

## Troubleshooting

- "Wishes could not be loaded": check the Web app access is "Anyone" and the URL ends in /exec.
- Posted but not showing: wait a few seconds and refresh. If AUTO_APPROVE is false, set YES in the sheet.
- Photo not showing: make sure you ran `authorize` once, and that you did not change the Drive folder sharing.
