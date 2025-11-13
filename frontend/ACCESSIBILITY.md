# Accessibility Guide

CardanoPay is committed to providing an accessible experience for all users, including those using assistive technologies.

## Accessibility Features

### Keyboard Navigation

All interactive elements in CardanoPay can be accessed using only a keyboard:

- **Tab**: Move to the next interactive element
- **Shift + Tab**: Move to the previous interactive element
- **Enter**: Activate buttons and links
- **Space**: Activate buttons and checkboxes
- **Escape**: Close dialogs and modals
- **Arrow Keys**: Navigate through select options and menus
- **Shift + ?**: Show keyboard shortcuts help dialog

### Screen Reader Support

CardanoPay includes comprehensive screen reader support:

- **ARIA Labels**: All interactive elements have descriptive labels
- **ARIA Roles**: Proper semantic roles for navigation, main content, and regions
- **Live Regions**: Dynamic content changes are announced to screen readers
- **Status Updates**: Transaction status changes and notifications are announced
- **Form Validation**: Error messages are associated with form fields and announced

### Visual Accessibility

- **Focus Indicators**: Clear visual focus indicators on all interactive elements
- **Color Contrast**: WCAG AA compliant color contrast ratios
- **Text Sizing**: Responsive text that scales with browser settings
- **Dark Mode**: Full dark mode support with proper contrast
- **Skip Navigation**: Skip to main content link for keyboard users

### Semantic HTML

- **Heading Hierarchy**: Proper h1-h6 heading structure
- **Landmark Regions**: Header, main, navigation, and footer landmarks
- **Lists**: Proper use of ordered and unordered lists
- **Forms**: Properly labeled form controls with associated error messages

## Testing

CardanoPay has been tested with:

- **Screen Readers**: NVDA, JAWS, VoiceOver
- **Keyboard Navigation**: All features accessible via keyboard
- **Browser Zoom**: Tested up to 200% zoom
- **Color Blindness**: Tested with various color blindness simulators

## Reporting Issues

If you encounter any accessibility issues, please report them by:

1. Opening an issue on our GitHub repository
2. Contacting our support team
3. Emailing accessibility@cardanopay.io

Please include:
- Description of the issue
- Steps to reproduce
- Browser and assistive technology used
- Screenshots or recordings if applicable

## WCAG Compliance

CardanoPay aims to meet WCAG 2.1 Level AA standards. We continuously work to improve accessibility and welcome feedback.

## Keyboard Shortcuts

Press **Shift + ?** anywhere in the application to view available keyboard shortcuts.

## Screen Reader Announcements

The following events trigger screen reader announcements:

- Transaction status changes
- Form validation errors
- Wallet connection status
- Payment confirmations
- Approval requests
- System notifications

## Focus Management

- Focus is automatically moved to dialogs when opened
- Focus is trapped within modal dialogs
- Focus returns to the trigger element when dialogs close
- Skip navigation link allows jumping to main content

## Form Accessibility

All forms include:

- Visible and programmatic labels
- Required field indicators
- Inline validation with error messages
- Error summaries for complex forms
- Clear instructions and help text

## Component Accessibility

### Buttons
- Clear labels describing the action
- Disabled state properly communicated
- Loading states announced to screen readers

### Links
- Descriptive link text (no "click here")
- External links indicated
- Current page indicated in navigation

### Forms
- Labels associated with inputs
- Error messages linked to fields
- Required fields marked
- Validation feedback provided

### Dialogs
- Focus trapped within dialog
- Escape key closes dialog
- Focus returned on close
- Proper ARIA attributes

### Tables
- Column headers properly marked
- Row headers where appropriate
- Caption or aria-label provided
- Sortable columns indicated

### Notifications
- Appropriate aria-live regions
- Dismissible with keyboard
- Sufficient display time
- Clear action buttons

## Best Practices for Developers

When contributing to CardanoPay:

1. **Use Semantic HTML**: Use appropriate HTML elements
2. **Add ARIA Labels**: Provide descriptive labels for all interactive elements
3. **Test with Keyboard**: Ensure all features work with keyboard only
4. **Test with Screen Reader**: Verify announcements are clear and helpful
5. **Check Color Contrast**: Ensure text meets WCAG AA standards
6. **Provide Focus Indicators**: Make focus visible for keyboard users
7. **Use Live Regions**: Announce dynamic content changes
8. **Handle Loading States**: Communicate loading to assistive technologies

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM Resources](https://webaim.org/resources/)
- [A11y Project](https://www.a11yproject.com/)

## Continuous Improvement

We are committed to continuously improving accessibility. Our roadmap includes:

- Regular accessibility audits
- User testing with assistive technology users
- Automated accessibility testing in CI/CD
- Training for all developers on accessibility best practices
