# BatchLink Portal

An installable, responsive batch directory designed for GitHub Pages and Firebase.

## Before you publish

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/), then register a **Web app**.
2. Copy its Firebase configuration into `src/firebase.js`.
3. In Firebase Authentication, enable **Google** and **Email/Password**. Add your GitHub Pages domain to **Authorized domains**.
4. Create **Cloud Firestore**. Start in test mode only while developing; before sharing, use the security rules below. Profile photos are compressed and saved directly in each profile document, so this starter does not require Cloud Storage or a billing account.
5. Install and test locally: `npm install`, then `npm run dev`.
6. Push the source files to a GitHub repository. The included `.github/workflows/deploy.yml` builds and publishes the site automatically when you push to `main`. In the repository, choose **Settings → Pages → Source: GitHub Actions**. Relative paths are already configured, so it works whether the site is at a custom domain or `https://username.github.io/repository/`.

## Password and mobile-number safety

The site deliberately never saves passwords itself. Firebase Authentication hashes and manages email/password credentials and keeps signed-in users signed in. A secure **mobile number + password** sign-in requires a custom identity backend; it must not be implemented by storing passwords in Firestore. Firebase's built-in phone option uses a one-time SMS code instead. The current build provides secure Google and email/password sign-in, and collects the WhatsApp/mobile number in a member profile.

## Recommended Firestore rules

Paste these rules into the **Rules** tab of your Firestore database, then click **Publish**:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /profiles/{userId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null && request.auth.uid == userId;
      allow delete: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Included now

- PWA manifest, offline app shell, responsive phone/laptop layout, and install support
- Google and secure email/password sign-in with persisted sessions
- Profile photo upload (compressed and stored in Firestore), editable rich member profile, DH education / sanad / convocation fields
- Search, current-path filters, privacy choice, WhatsApp contact links, cards and detail view
- A deliberately scoped foundation for later moderated groups and opportunities

For a real class directory, obtain clear member consent before publishing photos, phone numbers, or location and add a named moderator before enabling discussion features.
