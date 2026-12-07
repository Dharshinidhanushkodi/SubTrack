
# SubTrack – Smart Subscription Manager

SubTrack is a modern subscription management web application that helps users organize, monitor, and manage their recurring subscriptions in one place.

From entertainment and music platforms to shopping memberships and software plans, SubTrack makes it easier to track upcoming payments and understand recurring expenses.

## Features

### Dashboard
- Total subscription count
- Monthly spending overview
- Estimated yearly spending
- Upcoming payments within 7 days

### Subscription Management
- Add new subscriptions
- Edit existing subscription details
- Delete subscriptions
- Track subscription provider and category
- Set subscription price and billing cycle
- Store payment method and additional notes

### Billing Management
- Weekly, monthly, and yearly billing cycles
- Automatic monthly cost estimation
- Automatic yearly cost estimation
- Next payment date tracking
- Upcoming payment reminders within 30 days

### Subscription Status
- Active subscriptions
- Paused subscriptions
- Cancelled subscriptions
- Resume paused subscriptions

### Search and Filters
- Search subscriptions by name and provider
- Filter by category
- Filter by subscription status
- Sort by renewal date
- Sort by price
- Sort alphabetically

### Spending Insights
- Category-wise monthly spending breakdown
- Visual spending progress bars
- Monthly and yearly expense calculations

### Payment History
- Store manually recorded payment entries
- View previous payment amounts and dates

### Additional Features
- Responsive design for desktop and mobile
- Dark-themed modern interface
- LocalStorage data persistence
- No backend required

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Browser LocalStorage
- Google Fonts

## Project Structure

```text
SubTrack/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Dharshinidhanushkodi/SubTrack.git
```

### 2. Open the Project

Navigate to the project folder:

```bash
cd SubTrack
```

### 3. Run the Application

Open `index.html` in your browser.

You can also use the Live Server extension in Visual Studio Code.

## GitHub Pages Deployment

1. Create a new public repository named `SubTrack`.
2. Upload `index.html`, `style.css`, `script.js`, and `README.md` directly into the repository root.
3. Open the repository's Settings.
4. Select Pages from the sidebar.
5. Under Build and deployment, select Deploy from a branch.
6. Choose the `main` branch.
7. Select `/(root)` as the folder.
8. Click Save.

Your application will be available at:

```text
https://YOUR-USERNAME.github.io/SubTrack/
```

## Data Storage and Privacy

SubTrack uses browser LocalStorage to save subscription details and manually recorded payment history.

- Data remains in the browser where it was created.
- No server or external database is required.
- Clearing browser storage may permanently remove saved data.
- Data does not automatically synchronize between devices.

## Important Notes

- Upcoming payment reminders are displayed inside the application.
- Payments are not automatically processed.
- The application does not connect to bank accounts or payment providers.
- Payment history entries must be recorded manually.
- Monthly and yearly spending figures are estimates based on active subscriptions.

## Future Enhancements

- Export subscription details to CSV
- Payment reminder notifications
- Subscription spending charts
- Data backup and restore
- Currency selection
- Calendar integration
- Subscription renewal analytics

## Author

**Dharshini Dhanushkodi**

GitHub: [DharshiniDhanushkodi](https://github.com/Dharshinidhanushkodi)

## License

This project is open source and available under the MIT License.
