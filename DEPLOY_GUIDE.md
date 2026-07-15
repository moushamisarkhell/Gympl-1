# Getting GPL Live — A No-Coding Guide

Follow these steps in order. Each one is mostly clicking buttons on a website and
pasting a few values. Set aside about 45–60 minutes the first time.

You'll end up with:
- A free database (MongoDB Atlas)
- Free image storage (Cloudinary)
- Your website live on the internet (Railway)
- An admin login you can use immediately

---

## Before you start: create 3 free accounts

Open these three sites in new tabs and sign up (email + password is enough,
no credit card required for any of them):

1. **GitHub** — https://github.com/signup (where your code will live)
2. **MongoDB Atlas** — https://www.mongodb.com/cloud/atlas/register (your database)
3. **Cloudinary** — https://cloudinary.com/users/register/free (photo storage)

You'll create a 4th account (Railway) in Step 3 — it's easiest to sign up
using your new GitHub account, so do GitHub first.

---

## Step 1 — Put the code on GitHub (no typing commands)

1. Unzip the `gpl-cricket-auction-platform.zip` file I gave you on your computer.
   You should see a folder called `gpl` inside.
2. Go to https://github.com/new
3. Repository name: type `gpl-auction` (or anything you like)
4. Leave it **Public** or **Private** — either works. Click **Create repository**.
5. On the next page, click the link that says **"uploading an existing file"**.
6. Open the `gpl` folder on your computer, select **all files and folders inside it**
   (not the outer `gpl` folder itself — go one level in), and drag them into the
   browser window.
7. Wait for the upload to finish, then scroll down and click **Commit changes**.

You now have your code on GitHub. You won't need to touch code at all — the
rest of this guide is configuration.

---

## Step 2 — Set up your free database (MongoDB Atlas)

1. In MongoDB Atlas, click **Build a Database**.
2. Choose the **FREE (M0)** option. Pick any cloud provider/region close to you.
   Click **Create**.
3. It'll ask you to create a database user:
   - Username: `gpladmin` (or anything)
   - Password: click **Autogenerate Secure Password**, then **copy it somewhere safe**
     — you'll need it in a minute.
4. Under **Network Access**, click **Add IP Address** → **Allow Access from Anywhere**
   (this is fine for getting started). Click **Confirm**.
5. Click **Database** in the left sidebar, then **Connect** on your new cluster.
6. Choose **Drivers**, and copy the connection string shown. It looks like:
   ```
   mongodb+srv://gpladmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. In that string, replace `<password>` with the password you copied in step 3.
   Then add `gpl` right after `.net/` so it reads `.net/gpl?retryWrites=...`
   (this names your database "gpl"). **Save this final string somewhere** —
   this is your `MONGODB_URI` value for Step 4.

---

## Step 3 — Set up free photo storage (Cloudinary)

1. After signing up and logging into Cloudinary, you'll land on a **Dashboard**.
2. You'll see three values right there: **Cloud Name**, **API Key**, **API Secret**.
3. Copy all three somewhere safe — you'll paste them in Step 4.

---

## Step 4 — Deploy your website (Railway)

1. Go to https://railway.app and click **Login**, then **Login with GitHub**
   (this also creates your Railway account).
2. Click **New Project** → **Deploy from GitHub repo** → pick the `gpl-auction`
   repo you created in Step 1. Click **Deploy Now**.
3. Railway will start building — it will likely **fail the first time**, that's
   expected because it doesn't have its configuration yet. Click into the
   service (the box that appeared) to continue.
4. Click the **Variables** tab. Click **Raw Editor** and paste this in, replacing
   each `PASTE_...` with the real values you saved earlier:

   ```
   MONGODB_URI=PASTE_YOUR_MONGODB_CONNECTION_STRING
   JWT_ACCESS_SECRET=PASTE_ANY_LONG_RANDOM_TEXT_HERE_1
   JWT_REFRESH_SECRET=PASTE_ANY_LONG_RANDOM_TEXT_HERE_2
   JWT_ACCESS_EXPIRES=15m
   JWT_REFRESH_EXPIRES=7d
   CLOUDINARY_CLOUD_NAME=PASTE_YOUR_CLOUDINARY_CLOUD_NAME
   CLOUDINARY_API_KEY=PASTE_YOUR_CLOUDINARY_API_KEY
   CLOUDINARY_API_SECRET=PASTE_YOUR_CLOUDINARY_API_SECRET
   SEED_SUPERADMIN_EMAIL=you@example.com
   SEED_SUPERADMIN_PASSWORD=ChooseAStrongPassword123!
   NODE_ENV=production
   ```

   For the two `JWT_..._SECRET` values: just mash your keyboard for 30+
   random characters, e.g. `k3jH8sPqL9xVwT2mNzR7bY4cFgD1aE6`. Nobody needs
   to remember these — they're just secret keys the app uses internally.

   For `SEED_SUPERADMIN_EMAIL` / `SEED_SUPERADMIN_PASSWORD`: this becomes
   **your own admin login** for the website. Use a real email you can
   remember and a strong password.

5. Click **Deploy** (or it may auto-redeploy after saving variables).
6. Once it finishes building, click **Settings** → under **Networking**,
   click **Generate Domain**. Railway will give you a public URL like
   `https://gpl-auction-production.up.railway.app`.
7. Go back to **Variables** and add two more, using the URL you just got:
   ```
   NEXT_PUBLIC_APP_URL=https://gpl-auction-production.up.railway.app
   NEXT_PUBLIC_SOCKET_URL=https://gpl-auction-production.up.railway.app
   ```
8. Save — Railway will redeploy automatically. Wait for the build to show
   a green checkmark (usually 2–4 minutes).

---

## Step 5 — Log in

1. Visit your Railway URL in a browser.
2. Click **Sign In**, and log in with the `SEED_SUPERADMIN_EMAIL` /
   `SEED_SUPERADMIN_PASSWORD` you set in Step 4. This account is a **Super Admin**
   — it was created automatically the first time your app started.
3. You're in the admin dashboard. From here (all clickable, no code):
   - **Tournaments** → create a tournament, then create a Season inside it
   - **Users** → create accounts for your team owners (role: "Team Owner")
   - **Teams** → create each team and assign it to one of those owners
   - **Players** → add players one by one, or bulk-upload a CSV
   - **Auctions** → create the auction (this locks in the player order)
   - Click **Control** next to the auction on auction day to run it, and
     share the **Live view** link with everyone watching

---

## Troubleshooting

- **Build fails on Railway**: click into the failed deploy and read the red
  text — 9 times out of 10 it's a missing/misspelled environment variable.
  Double-check the Variables tab against the list in Step 4.
- **"Cannot connect to database"**: recheck your `MONGODB_URI` — make sure
  `<password>` was actually replaced, and that Network Access in Atlas is
  set to "Allow from Anywhere."
- **Login page says "session expired" immediately**: the two `JWT_..._SECRET`
  values are probably missing — check Variables.
- **Images won't upload**: double check the three `CLOUDINARY_...` values
  were copied exactly from your Cloudinary dashboard.

## If you get stuck

Come back to this chat and tell me exactly what you see on screen (screenshots
help a lot) — I'll walk you through fixing it.
