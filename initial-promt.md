## two-minutes Rules
what I know: I need a tool to help me create better prompts that use the RTCE Framework.
what I'm unsure: how accurate would those prompts be
What good looks like: An interface that includes 4 fields where I can specify the role, tasks, context and expectation so that I can write better prompts.

## Prompt 1
Role: Senior Software Engineer
Task: Create a web application that includes the following:
    A form with 4 inputs: Role, Task, Context, Expectation
        * Role: Text field
        * Task: Text area
        * Context: Text area
        * Expectation: Text area
        

    A button that generates a prompt using the RTCE Framework. 
    A text area that displays the generated prompt.
    A button that copies the generated prompt to the clipboard.

    When i click on button generate prompt, it should call Antropics AI using the Sonnet 4.6 model and an API Key. The prompt should be as the following:
    
    "Generate a prompt using the RTCE Framework with the following information:
    Role: {role}
    Task: {task}
    Context: {context}
    Expectation: {expectation}"

    The output should be displayed below the form.
    Once generated and I review and make changes to the inputs if needed which will enable (disabled after clicking it the first time) the submit button to regenetate the prompt. 
    I should be able to copy the prompt to the clipboard using the button that copies the generated prompt to the clipboard.
    
Context: Creaeting Prompts that adhire with the RTCE Framework can something be hard and time consuming. This tool should help me create better prompts. The idea is to create more effective prompts that will yield better results when used with AI models.
Expectation: 
    - A monotonic project written using React in the frontend. Use use-context API to share the state between components. Use local storage to persist the state. No backend or database needed 
    - For styling and components use Shadcn UI library and Tailwind CSS.
    - Use vite as the build tool for the project.
    - Write clean, well-documented and maintainable code following the best practices of React and web development.
    - Use TypeScript for type safety.
    - The code should be modular and easy to understand. Following Clean Code and Solid standards
    - Use the Smart Component architecture when creating components. Styling should be isolated to each component using Tailwind CSS utilities. Avoid inline styles and CSS-in-JS.
    - If global state is required, use the use-context API to share the state between components. Use local storage to persist the state.
    - Error handling should be implemented at each level of the application.
    
