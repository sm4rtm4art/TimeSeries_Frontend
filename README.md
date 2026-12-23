# Time Series Forecasting Platform

[![codecov](https://codecov.io/github/sm4rtm4art/TimeSeries_Frontend/graph/badge.svg?token=F3TO61yJUZ)](https://codecov.io/github/sm4rtm4art/TimeSeries_Frontend)
[![GitHub license](https://img.shields.io/github/license/sm4rtm4art/TimeSeries_Frontend)](https://github.com/sm4rtm4art/TimeSeries_Frontend/blob/main/LICENSE)
[![Deno](https://img.shields.io/badge/deno-v2.9-blue.svg)](https://deno.land)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
![Deno JS](https://img.shields.io/badge/deno%20js-000000?style=for-the-badge&logo=deno&logoColor=white)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8)](https://tailwindcss.com/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

<!-- [![CI](https://github.com/sm4rtm4art/TimeSeries_Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/sm4rtm4art/TimeSeries_Frontend/actions/workflows/ci.yml)  -->

## Live Demo

Try the production deployment on Vercel:
[v0-timeseries-five.vercel.app](https://v0-timeseries-five.vercel.app/)

## Overview

This frontend application provides an interface for time series forecasting with
support for multiple forecasting models like N-BEATS, Prophet, and TiDE. The
application follows SOLID principles and uses a flexible component architecture
to allow easy addition of new models.

## Features

- Flexible model registry system for adding new forecasting models
- Dynamic parameter configuration for each model type
- Model training workflow with real-time progress tracking
- Dataset selection and management
- Clean, modern UI with dark mode support
- TypeScript for improved type safety

## Real-time Updates

The application uses WebSockets for real-time updates during model training:

- **Live Training Progress**: Watch training progress in real-time with detailed
  metrics
- **Resource Monitoring**: Monitor CPU and memory usage during training
- **Automatic Reconnection**: Handles connection issues with smart retry logic
- **Efficient Updates**: Optimized message protocol minimizes bandwidth usage

This real-time capability enables a responsive user experience when training
complex models that might take significant time to complete.

## Requirements

- Deno 2.9 or higher (CI pins `v2.9.5`)
- Make
- pre-commit
- Node.js 22 or higher (CI uses 24)
- pnpm 11 or higher, to install dependencies and run the Next.js build and
  development server

## Installation

### Automatic Setup

1. Clone the repository:

```bash
git clone https://github.com/your-username/TimeSeries_Frontend.git
cd TimeSeries_Frontend
```

2. Install required tooling:

```bash
# For macOS
brew install deno node pre-commit pnpm
```

For other platforms, install Deno from https://deno.com/, Node.js from
https://nodejs.org/, pre-commit from https://pre-commit.com/, and pnpm from
https://pnpm.io/.

3. Run the setup command:

```bash
make setup
```

### Manual Setup

1. Clone the repository:

```bash
git clone https://github.com/your-username/TimeSeries_Frontend.git
cd TimeSeries_Frontend
```

2. Install Deno, Node.js, pnpm and pre-commit (if not already installed):

```bash
# For macOS
brew install deno node pre-commit pnpm

# For Linux (install Node.js from https://nodejs.org/ and pnpm from https://pnpm.io/)
curl -fsSL https://deno.land/x/install/install.sh | sh
python -m pip install pre-commit
```

3. Initialize project tooling:

```bash
make setup
```

## Running the Application

### Development Server

Start the regular development server:

```bash
make dev
```

Start the local environment development server (with mocked data):

```bash
make dev-local
```

The application will be available at http://localhost:3000.

### Environment Configuration

The project supports multiple environments:

- `local` - Local development with mocked data
- `development` - Development environment with test API
- `test` - Testing environment
- `production` - Production environment

To create custom environment configurations:

1. Copy `.env.example` to `.env.{environment}` (e.g., `.env.local`)
2. Modify the variables as needed

### Deploying to Vercel

1. Import this repository in Vercel.
2. In project settings, set **Root Directory** to `src`.
3. In **Environment Variables**, add:
   - `NEXT_PUBLIC_API_BASE_URL` = your backend API URL
4. Deploy from `main` (or your release branch) and use the generated domain.

If the app shows API access errors in production, verify that
`NEXT_PUBLIC_API_BASE_URL` is set for the **Production** environment and points
to a reachable backend with CORS enabled for your Vercel domain.

## Building for Production

Build the application for production:

```bash
make build
```

Serve the built static site from `src/out` at http://localhost:3000 (run
`make build` first):

```bash
make start
```

## Project Structure

- `/src` - Source code directory
  - `/app` - Next.js application files
  - `/components` - React components
  - `/hooks` - Custom React hooks
  - `/lib` - Utility functions and libraries
  - `/public` - Static assets
  - `/styles` - Global styles

## Testing Strategy

The project implements a comprehensive testing approach across multiple layers:

### Unit Testing

- Component testing with React Testing Library
- Model registry and utility function tests
- Type validation tests

### Integration Testing

- Component interaction testing
- API client testing with mock servers
- State management testing

### End-to-End Testing

- Critical user flow validation
- Backend integration testing
- WebSocket communication testing

### Performance Testing

- Rendering performance measurements
- Network operation optimizations
- Memory usage monitoring

### React Testing with Deno

We've implemented several improvements to support React component testing in
Deno:

1. **Enhanced Type Declarations**:

   - Added proper JSX element type definitions
   - Updated React component return types
   - Created appropriate module declarations

2. **Import Path Optimization**:

   - Ensured proper file extensions in imports
   - Configured import map for correct module resolution

3. **Documentation**:
   - Added notes about current testing limitations
   - Provided workarounds for common issues

While there are still some compatibility challenges between Deno's type system
and React's JSX, our improvements allow for reliable testing of both UI
components and business logic.

Run tests with:

```bash
make test
```

## Technology Stack

- Deno 2.9 for linting, formatting and tests
- Node.js and pnpm for the Next.js build and development server
- Next.js 15
- React 19
- Tailwind CSS
- Radix UI Components
- Recharts for data visualization
- D3.js and Observable Plot for advanced visualizations

## Architecture

The application follows SOLID principles and uses several design patterns to
ensure maintainability and extensibility:

### Model Registry

The core of the application is a flexible model registry system that implements
the Factory pattern:

- **Dynamic Registration**: Models can be registered at runtime
- **Type Safety**: Strong TypeScript typing for all model definitions
- **Parameter Validation**: Automatic validation of model parameters
- **Extensibility**: New models can be added without modifying existing code

### Design Patterns

- **Factory Pattern**: Used for creating model instances
- **Strategy Pattern**: Applied for interchangeable forecasting algorithms
- **Observer Pattern**: Implemented for reactive UI updates
- **Adapter Pattern**: Used for backend API communication
- **Repository Pattern**: Applied for data access abstraction

### Component Architecture

- **Single Responsibility**: Each component has a clear, focused purpose
- **Composition over Inheritance**: Components are composed of smaller, reusable
  parts
- **Container/Presenter Pattern**: Separation of logic and presentation
- **Custom Hooks**: Encapsulation of reusable logic

## Why Deno?

- **Security**: Deno has a permissions system that provides greater security by
  default
- **TypeScript built-in**: No need for additional TypeScript configuration
- **Modern JavaScript**: First-class support for ESM and top-level await
- **Built-in tooling**: Includes testing, formatting, and linting out of the box
- **Node.js compatibility**: Deno 2.0 can use npm packages seamlessly
- **Improved performance**: Better runtime performance than Node.js

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Dependabot and the pnpm age gate

Installs use a 24-hour release-age gate (`minimumReleaseAge: 1440` in
`src/pnpm-workspace.yaml`). CI and Vercel run `pnpm install --frozen-lockfile`,
so a Dependabot PR fails when its lockfile pins a package (often a
**transitive**) younger than 24 hours:

`ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`

Fix options:

1. **Wait** until the flagged package is at least 24 hours old, then re-run the
   failed GitHub Action / Vercel deploy.
2. **Re-resolve** under the age policy when an older version still satisfies the
   range:

```bash
git checkout dependabot/<branch>
make lockfile-sync
# commit src/pnpm-lock.yaml if it changed, then push
```

If `make lockfile-sync` cannot find an aged version in range, waiting is the
correct fix — do not lower the age gate or add one-off overrides.

Prefer the grouped `npm-minor-and-patch` Dependabot PRs, and close superseded
single-dependency PRs when you triage the queue.

## Development Notes

### Linting Issues

The codebase currently has some linting issues that are being addressed
gradually:

1. **'any' type usage**: We're working on replacing `any` types with more
   specific types
2. **Unused variables**: Some variables are unused and should be prefixed with
   underscores
3. **Async functions without await**: Some async functions need await statements
   or should have the async keyword removed

To keep linting and formatting clean during development, run:

```bash
make fmt
make lint
```

Then address any remaining issues manually in the reported files.

### Pre-commit configuration

The pre-commit hooks are configured in `.pre-commit-config.yaml`. We're
currently ignoring:

- `no-explicit-any`: allows `any` type for now
- `require-await`: allows async functions without await
- `no-unused-vars`: allows unused variables

In production code, these issues should be properly addressed.

To run all pre-commit hooks locally:

```bash
make pre-commit
```
