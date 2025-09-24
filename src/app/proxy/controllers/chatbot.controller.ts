import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { weatherApiTool, googlePlacesApiTool } from "../tools/openAI.tools";

// Create shared model and chain once per runtime
const model = new ChatOpenAI({ 
  modelName: "gpt-4o-mini", 
  apiKey: process.env.OPENAI_API_KEY,
  temperature: 0.7
});


const llmwithtools = model.bindTools([weatherApiTool, googlePlacesApiTool]);

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "You are a helpful assistant about safe dining."],
  ["human", "{input}"],
]);

const chain = prompt.pipe(llmwithtools);


export async function generateChatResponse(input: string): Promise<string> {
    const response = await chain.invoke({ input });
    
    // Check if the response contains tool calls
    if (response.tool_calls && response.tool_calls.length > 0) {
      // Execute the tool calls
      const toolResults = await Promise.all(
        response.tool_calls.map(async (toolCall) => {
          if (toolCall.name === 'weatherApi') {
            return await weatherApiTool.invoke(toolCall.args);
          } else if (toolCall.name === 'googlePlacesApi') {
            return await googlePlacesApiTool.invoke(toolCall.args);
          }
          return 'Tool not found';
        })
      );
      
      // Return the tool results
      return toolResults.join('\n');
    }
    
    // Return regular text content
    const content = typeof response.content === 'string' 
      ? response.content 
      : Array.isArray(response.content) 
        ? response.content.map((c: any) => (typeof c === 'string' ? c : c?.text ?? '')).join('')
        : '';
    return content || 'I could not generate a response.';
  }