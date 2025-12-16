# 🚀 Questopix Frontend Application

Welcome to the Questopix frontend\! This project is a modern web application built with React, Vite, and TypeScript, featuring a robust routing and data-fetching setup.

This guide provides all the necessary information for developers to get started, run the project, and contribute according to its established best practices.

## ✨ Tech Stack

This project uses a modern, type-safe stack:

  * **Framework:** React 19
  * **Build Tool:** Vite
  * **Language:** TypeScript
  * **Routing:** @tanstack/react-router (v1)
  * **Data Fetching & State:** @tanstack/react-query (v5)
  * **Styling:** TailwindCSS
  * **Authentication:** `keycloak-js` (via router context)
  * **Linting:** ESLint & TypeScript-ESLint

-----

## 🏁 Getting Started

Follow these steps to get the development environment running on your local machine.

### Prerequisites

  * [Node.js](https://nodejs.org/) (v18 or newer recommended)
  * [npm](https://www.npmjs.com/) (v9 or newer)

### 💻 Installation & Running

1.  **Navigate to the app directory:**
    All frontend code is located inside the `questopix-app` folder.

    ```bash
    cd questopix-app
    ```

2.  **Configure environment variables:**
    Create a `.env.local` file from the example:

    ```bash
    cp .env.local.example .env.local
    ```

    The `.env.local` file contains configuration for:
    - **Keycloak Authentication** (`VITE_AUTH_AUTHORITY_CLIENT_ID`, `VITE_AUTH_AUTHORITY_URL`)
    - **Backend API** (`VITE_API_BASE_URL`)

    Default values are set for local development with Docker backend.

3.  **Install dependencies:**

    ```bash
    npm install
    ```

4.  **Run the development server:**

    ```bash
    npm run dev
    ```

The application will now be running on `http://localhost:5173` (or the next available port).

### 📜 Available Scripts

  * `npm run dev`: Starts the Vite development server with hot-reloading.
  * `npm run build`: Compiles TypeScript and builds the application for production.
  * `npm run lint`: Runs ESLint to check for code quality and style issues.
  * `npm run preview`: Serves the production-built application locally for testing.

-----

## 🏛️ Project Structure

Here is a high-level overview of the most important directories:

```
questopix-app/
├── public/            # Static assets (images, fonts, etc.)
├── src/
│   ├── components/    # Reusable React components (e.g., buttons, modals)
│   │   └── layout/    # Main application layout (Layout.tsx)
│   ├── lib/           # Utility functions, API helpers (api.ts)
│   ├── pages/         # Top-level page components (views)
│   ├── routes/        # All routing configuration
│   │   ├── Pages.tsx  # Lazy-loaded page components
│   │   ├── PathConstants.tsx # Centralized path definitions (IMPORTANT)
│   │   └── router.tsx # The main router definition (IMPORTANT)
│   ├── App.tsx        # Main App component (router provider)
│   ├── main.tsx       # Application entry point
│   └── index.css      # Global styles & Tailwind base layers
├── tailwind.config.ts # TailwindCSS configuration
├── tsconfig.json      # Main TypeScript configuration
└── vite.config.ts     # Vite configuration
```

-----

## ✍️ Developer Guidelines & Best Practices

To maintain code quality and consistency, please follow these guidelines.

### 1\. Routing (TanStack Router)

This project uses **TanStack Router** for all navigation. The entire routing logic is centralized in the `src/routes/` directory.

  * **NEVER Hardcode URLs:** Always import paths from `src/routes/PathConstants.tsx`.

      * **Good:** `import PathConsts from '../routes/PathConstants'; ... <Link to={PathConsts.MY_GAMES} />`
      * **Bad:** `<Link to="/user/games" />`

  * **Adding a New Page:**

    1.  Create your component in the `src/pages/` directory.
    2.  Lazy-load your component in `src/routes/Pages.tsx`.
    3.  Define a new path in `src/routes/PathConstants.tsx`.
    4.  Create a new `createRoute` instance in `src/routes/router.tsx` and add it to the `routeTree`.

  * **Protected Routes:** For pages that require authentication, make sure your new route is a **child of the `protectedRoute`** in `src/routes/router.tsx`. This automatically handles auth checks and redirects.

  * **Accessing Route Params:** Use the `useParams` hook from `@tanstack/react-router`, as seen in `EditGamePage.tsx`.

### 2\. Data Fetching (TanStack Query)

All server-state management (fetching, caching, updating data) is to be handled by **TanStack Query**.

  * **Do NOT use `useEffect` + `fetch`:** This leads to complex, manual state management.
  * **Use `useQuery`:** For all data *fetching* operations.
  * **Use `useMutation`:** For all *data-changing* operations (POST, PUT, DELETE).
  * **Access QueryClient:** The `QueryClient` instance is available via the router context. You can access it in routes or components if needed.
  * **Writing custom hooks**: Group complex data fetching operations to custom hook named with the usage in mind **e.g. for all marketplace data operations create `useMarkeplace` hook and use it**

### 3\. Styling (TailwindCSS)

  * **Utility-First:** Use Tailwind utility classes directly in your JSX (`className="..."`).
  * **Avoid Custom CSS:** Do not write custom CSS files unless absolutely necessary for a complex, non-Tailwind component.
  * **Global Styles:** Global base styles are defined in `src/index.css`. Only add truly global styles there.
  * **Component Logic:** Keep components clean. If a component has complex conditional classes, consider using a library like `clsx` or abstracting logic into variables.

### 4\. Code Quality & TypeScript

  * **Strict Mode:** The project has `strict: true` enabled in `tsconfig.json`. Your code **must** be fully type-safe.
  * **Lint Before You Push:** Always run `npm run lint` before committing to catch errors early.
  * **Functional Components:** Use functional components with hooks.
  * **Props:** Define component props clearly using TypeScript `interface` or `type` aliases.

Here are several new sections to add to the "Developer Guidelines & Best Practices" part of your README to enhance code quality.

---

### 5. Component Design & Philosophy

* **Keep Components Small and Focused:** Adhere to the Single Responsibility Principle. A component should do one thing well. For example, a `GameList` component should list games, but the "Create Game" form should be a separate `CreateGameForm` component.
* **Favor Composition:** Build complex UI by combining smaller, simpler components. Avoid creating "god components" that try to manage too much.
* **Extract Reusable Logic into Hooks:** If you find yourself writing complex logic inside a component (e.g., state, effects, event handlers) that could be reused, extract it into a custom hook (e.g., `useGameFilters()`).
* **Avoid Prop Drilling:** Do not pass props down through many layers of components.
    * For **server state**, use `useQuery` to fetch data at the component that needs it.
    * For **global client state** (like auth, theme), use React Context (as we already do with the `auth` context in the router).

### 6. State Management Strategy

Clearly distinguish between the three types of state in the application:

* **1. Server State (via TanStack Query):**
    * **ANY** data that comes from or is sent to the server (e.g., games, user info, marketplace items) **must** be managed by TanStack Query (`useQuery`, `useMutation`).
    * This handles caching, refetching, and loading/error states for you.

* **2. Global Client State (via React Context):**
    * Use this *only* for state that is truly global and specific to the client (e.g., auth status, theme, or analytics consent).
    * Our router already provides the `auth` context, which is the correct pattern.

* **3. Local Component State (via `useState`/`useReducer`):**
    * Use this for state that is only relevant to a single component or its direct children (e.g., `isModalOpen: true`, form input values).

### 7. Naming & File Organization

* **Components:** Use `PascalCase` for component files and the component itself (e.g., `MyGamesPage.tsx`).
* **Hooks:** Use `useCamelCase` for custom hooks (e.g., `useExampleAuth.ts`).
* **Pages:** Page-level components are located in `src/pages/`.
* **Reusable Components:** Non-page components (buttons, inputs, cards) should go in `src/components/`.
* **Colocation:** For complex components, consider creating a folder and colocating related files (e.g., `src/components/GameCard/index.tsx`, `src/components/GameCard/types.ts`).
* **`index.ts` Barrels:** Use `index.ts` files (like in `src/routes/`) to simplify and control exports from a directory.

### 8. Imports

* **Use Absolute Imports:** The `tsconfig.app.json` is set up for you. Import from other modules using the `src/` path.
    * **Good:** `import MyComponent from 'src/components/MyComponent';`
    * **Bad:** `import MyComponent from '../../components/MyComponent';`
* **Sort Imports:** Keep imports clean and organized. A good convention is:
    1.  React imports (`react`, `react-dom`)
    2.  Third-party library imports (`@tanstack/react-router`, `keycloak-js`)
    3.  Absolute `src/` imports (your own modules)
    4.  Relative imports (`./`, `../`) (should only be used within modules, and still not a good practice)
    5.  Type-only imports
    6.  CSS/style imports (these will probably not be used in our project)

### 9. Error Handling

* **Use Error Boundaries:** TanStack Router supports error boundaries. Use them to catch rendering errors and show a graceful fallback UI instead of crashing the app.
* **Query/Mutation Errors:** Handle errors from `useQuery` and `useMutation` explicitly.
    * `useQuery` provides an `isError` boolean and an `error` object. Use these to show an error message to the user.
    * `useMutation` provides an `onError` callback. Use this to show notifications (e.g., "Failed to create game").
* **User-Friendly Messages:** Never show raw error objects or stack traces to the user. Always display a clear, human-readable message.
