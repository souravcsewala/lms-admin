# Farz Academy Admin Panel

A modern, responsive admin panel for Farz Academy built with React, Tailwind CSS, and Vite.

![Farz Academy Admin Panel](./screenshot.png)

## Features

- 📱 Fully responsive design
- 🎨 Modern UI with customizable themes
- 📊 Interactive charts and data visualization
- 📝 Complete dashboard with analytics
- 👤 User management
- 📚 Course management
- 🛒 Order tracking and management
- 🔔 Notification system
- 🌐 Multiple layouts with collapsible sidebar
- 📆 Event and webinar management

## Technology Stack

- **React** - Frontend library
- **React Router** - Navigation and routing
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Charting library for data visualization
- **React Icons** - Icon library
- **Vite** - Build tool and development server

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/farz-admin-panel.git
cd farz-admin-panel
```

2. Install dependencies:
```bash
npm install
# or
yarn
```

3. Start the development server:
```bash
npm run dev
# or
yarn dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Build for Production

```bash
npm run build
# or
yarn build
```

The build output will be in the `dist` directory.

## Project Structure

```
farz-admin-panel/
├── public/              # Static assets
├── src/
│   ├── assets/          # Images and other assets
│   ├── components/      # Reusable components
│   │   ├── dashboard/   # Dashboard-specific components
│   │   ├── layout/      # Layout components (sidebar, header)
│   │   └── ui/          # UI components (buttons, cards, etc.)
│   ├── context/         # React context providers
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Page components
│   ├── services/        # API services
│   ├── utils/           # Utility functions
│   ├── App.jsx          # Main App component
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── .gitignore
├── eslint.config.js     # ESLint configuration
├── index.html           # HTML template
├── package.json         # Dependencies and scripts
├── tailwind.config.js   # Tailwind CSS configuration
└── vite.config.js       # Vite configuration
```

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- [Tailwind CSS](https://tailwindcss.com/)
- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)
- [Recharts](https://recharts.org/)
- [React Icons](https://react-icons.github.io/react-icons/)
