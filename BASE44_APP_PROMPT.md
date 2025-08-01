# Aviation Content Library Mobile App - Complete Build Prompt

## App Overview
Create a comprehensive React Native/Expo mobile application called "Content Library Mobile" for aviation content management with user profiles and integrated AI chatbot functionality.

## Core Features Required

### 1. PROJECT SETUP & ARCHITECTURE
```
- React Native with Expo framework
- TypeScript for type safety
- NativeWind for TailwindCSS styling
- Navigation: React Navigation v6 with bottom tabs
- State Management: Context API + Local State
- Dependencies: @expo/vector-icons, react-native-safe-area-context
```

### 2. NAVIGATION STRUCTURE
Create bottom tab navigation with 4 main screens:
- **Home/Content Library** (primary screen)
- **Profile** (user management)
- **Chat** (AI chatbot)
- **Settings** (app preferences)

### 3. CONTENT LIBRARY SCREEN (Primary Feature)

#### Data Structure
Each content item should have:
```typescript
interface ContentItem {
  _id: string;
  id: string;
  rfiName: string; // Content title
  rfiTemplateDescription: string; // Content description
  contentLibrary: string;
  project: string;
  files: {
    originalName: string;
    filename: string;
  };
  data: [{
    id: string;
    domain: string;
    department: string;
    searchedCategory: string;
    contentLibrary: string;
    project: string;
    agents: string[];
    startDate: string;
    completionDate: string;
  }];
  createdAt: string;
  updatedAt: string;
}
```

#### Sample Aviation Data (Include 10+ items)
- Flight Safety Protocols
- Aircraft Maintenance Manual
- Crew Training Requirements
- Weather Analysis Reports
- Passenger Service Standards
- Fuel Efficiency Guidelines
- Emergency Response Procedures
- Regulatory Compliance Checklist
- Ground Handling Procedures
- Navigation Systems Manual

#### Filter Options
```typescript
filterOptions = {
  domains: ["Safety", "Maintenance", "Training", "Operations", "Customer Service", "Compliance", "Ground Operations", "Navigation"],
  departments: ["Flight Operations", "Aircraft Maintenance", "Human Resources", "Flight Planning", "Cabin Operations", "Quality Assurance", "Safety Management", "Ground Services"],
  categories: ["Safety Protocols", "Maintenance Procedures", "Training Programs", "Weather Analysis", "Service Standards", "Fuel Management", "Emergency Procedures", "Regulatory Requirements", "Ground Handling", "Navigation Systems"],
  contentLibraries: ["Safety Documentation", "Maintenance Documentation", "Training Materials", "Operations Data", "Service Documentation", "Compliance Documentation", "Technical Documentation"],
  projects: ["Aviation Safety Initiative", "Fleet Maintenance Program", "Crew Development Program", "Route Optimization Study", "Customer Experience Enhancement", "Sustainability Initiative", "Emergency Preparedness Program", "Regulatory Compliance Audit", "Ground Operations Enhancement", "Navigation Modernization"]
}
```

#### UI Components Required

**Header Section:**
- App title: "Content Library"
- Item count display: "{count} content items available"
- Refresh control for pull-to-refresh

**Search Bar:**
- Text input with search icon
- Placeholder: "Search content..."
- Clear button when text exists
- Real-time search functionality

**Filter Section:**
- Collapsible card with "Filters" title
- 5 dropdown filters in 2 rows:
  - Row 1: Domain, Department
  - Row 2: Category, Content Library
  - Row 3: Project (full width, no text truncation)
- Search and Reset buttons (blue theme)
- Dropdown component with modal selection

**Dropdown Specifications:**
```
- Modal popup with header and close button
- Scrollable options list
- Checkmark for selected item
- Text truncation: 13 characters + "..." (except Project dropdown)
- "All [Type]" options for each filter
```

**Content Cards:**
Each card should display:
- Header: Title + Ask AI button (blue, chat icon)
- Description (3-4 lines, gray text)
- Details grid (2 columns):
  - Domain | Department
  - Category | Project
  - Content Library | Files
  - Created TS | Updated TS
- Date format: "Jan 15, 2024"
- File names in blue color
- No status badges needed

**Pagination:**
- 6 items per page
- Centered pagination controls
- Previous/Next buttons with chevron icons
- Current page indicator: "X of Y"
- Results summary: "Showing X to Y of Z results"
- Blue color theme (#2563eb)

**Empty State:**
- Document icon (48px, gray)
- "No content found" title
- Descriptive text
- "Clear Filters" button

### 4. USER PROFILE SCREEN

#### Profile Header
- Avatar placeholder (circular, 80px)
- User name: "Aviation User"
- Email: "user@aviation.com"
- Role badge: "Content Manager"

#### Profile Sections
- **Personal Information**
  - Name, Email, Department, Role
  - Edit button (modal form)
- **Activity Stats**
  - Content viewed: 45
  - Searches performed: 123
  - AI queries: 67
- **Preferences**
  - Notification settings (toggle switches)
  - Default filters
  - Theme preference
- **Account Actions**
  - Change password
  - Export data
  - Sign out (red button)

### 5. AI CHATBOT SCREEN

#### Chat Interface Requirements
- **Header**: "AI Assistant" with online status indicator
- **Message Types**:
  - User messages (blue bubbles, right-aligned)
  - AI responses (gray bubbles, left-aligned)
  - System messages (centered, small text)

#### Chatbot Functionality
- **Welcome Message**: "Hi! I'm your aviation content assistant. Ask me about any content in your library!"
- **Quick Actions**: Pre-defined buttons for common queries
  - "Find safety protocols"
  - "Show recent updates"
  - "Explain maintenance procedures"
  - "Search training materials"

#### Message Features
- **Input Bar**: Text input + send button + attachment icon
- **Message Actions**: Copy, share, regenerate response
- **Typing Indicator**: Animated dots when AI is responding
- **Message Timestamps**: Show time for each message
- **Message History**: Persistent chat history

#### AI Response Types
```
1. Content Search Results:
   - List of matching content items
   - Brief descriptions
   - Direct links to content details

2. Explanations:
   - Detailed explanations of aviation concepts
   - Step-by-step procedures
   - Safety guidelines

3. Recommendations:
   - Suggested content based on user query
   - Related documents
   - Best practices

4. Quick Answers:
   - Direct answers to specific questions
   - Fact-based responses
   - Regulatory information
```

### 6. SETTINGS SCREEN

#### Settings Categories
- **Display**
  - Dark/Light theme toggle
  - Font size adjustment
  - Compact/Comfortable view
- **Notifications**
  - Push notifications
  - Email alerts
  - Update notifications
- **Data & Privacy**
  - Cache management
  - Data usage
  - Privacy preferences
- **About**
  - App version
  - Terms of service
  - Contact support

### 7. TECHNICAL SPECIFICATIONS

#### Color Scheme
```css
Primary Blue: #2563eb
Light Blue: #dbeafe
Gray Scale: #f9fafb, #6b7280, #374151, #111827
Success: #10b981
Warning: #f59e0b
Error: #ef4444
```

#### Typography
```
Headers: font-bold, text-lg to text-2xl
Body: text-sm to text-base
Labels: text-xs, font-medium, uppercase
Descriptions: text-gray-600, leading-5
```

#### Layout Spacing
```
Container padding: px-4
Card padding: p-4
Element margins: mb-4, mt-4
Grid gaps: gap-3, gap-4
Border radius: rounded-lg
```

#### Performance Requirements
- Lazy loading for content lists
- Image optimization
- Smooth scrolling
- Fast search (debounced)
- Offline capability for cached content

### 8. INTEGRATION POINTS

#### Content Management
- Filter state persistence
- Search history
- Favorite content (heart icon)
- Recent views tracking

#### User Data
- Profile photo upload
- Settings synchronization
- Activity logging
- Preference storage

#### Chatbot Integration
- Context awareness (current content)
- Content-specific queries
- Multi-turn conversations
- Response caching

### 9. RESPONSIVE DESIGN

#### Mobile Optimization
- Touch-friendly button sizes (min 44px)
- Swipe gestures for navigation
- Pull-to-refresh functionality
- Proper keyboard handling
- Safe area compatibility

#### Accessibility
- Screen reader support
- High contrast mode
- Larger text options
- Voice input for chat
- Clear focus indicators

### 10. ERROR HANDLING & STATES

#### Loading States
- Skeleton screens for content loading
- Shimmer effects for cards
- Loading spinners for actions
- Progressive loading for large lists

#### Error States
- Network error messages
- Retry functionality
- Graceful degradation
- Offline mode indicators

#### Empty States
- No content found
- No search results
- Empty chat history
- No notifications

### 11. SAMPLE MOCK DATA

Provide realistic aviation-specific content covering:
- Safety protocols and procedures
- Maintenance documentation
- Training materials
- Operational guidelines
- Regulatory compliance
- Emergency procedures
- Technical manuals
- Service standards

Each with appropriate metadata, realistic descriptions, and proper categorization.

### 12. FINAL REQUIREMENTS

#### Must-Have Features
✅ Fully functional search and filtering
✅ Working dropdown components with proper truncation
✅ Pagination with 6 items per page
✅ AI chatbot with aviation domain knowledge
✅ User profile management
✅ Cross-platform compatibility (iOS/Android)
✅ Professional UI/UX design
✅ Type-safe TypeScript implementation

#### Nice-to-Have Features
- Dark mode support
- Push notifications
- Offline synchronization
- Content bookmarking
- Advanced search filters
- Export functionality

Build this as a production-ready mobile application with clean, maintainable code, proper error handling, and excellent user experience. The app should feel native and performant on both iOS and Android platforms.

## Output Requirements
Generate a complete React Native/Expo application with:
1. All required screens and navigation
2. Functional components with proper state management
3. Mock data and realistic content
4. Styled components with NativeWind/TailwindCSS
5. Working chatbot with aviation knowledge
6. Professional UI design matching the specifications
7. TypeScript types and interfaces
8. Proper project structure and organization

The app should be immediately runnable with `npx expo start` after dependencies are installed.