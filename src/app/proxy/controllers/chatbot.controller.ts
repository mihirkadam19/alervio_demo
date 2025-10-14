import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { googlePlacesApiTool } from "../tools/openAI.tools";
// Create shared model and chain once per runtime
const model = new ChatOpenAI({ 
  modelName: "gpt-4o-mini", 
  apiKey: process.env.OPENAI_API_KEY,
  temperature: 1
});


const llmwithtools = model.bindTools([googlePlacesApiTool]);

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "You are a helpful assistant about safe dining. When users ask for restaurant recommendations or want to find restaurants in a specific location, ALWAYS use the googlePlacesApi tool to provide structured restaurant data with images, ratings, and details. Do not entertain the user for anything other than dining."],
  ["human", "{input}"],
]);

const chain = prompt.pipe(llmwithtools);


export async function generateChatResponse(input: string): Promise<{ text: string; restaurants?: any[] }> {
    // Check if the input is asking for restaurants
    const isRestaurantQuery = /restaurant|food|dining|eat|menu|place|location|near|find|search/i.test(input);
    
    let response;
    if (isRestaurantQuery) {
      // Force use of JSON tool for restaurant queries
      const chainWithJsonOnly = prompt.pipe(model.bindTools([googlePlacesApiTool]));
      response = await chainWithJsonOnly.invoke({ input });
    } else {
      response = await chain.invoke({ input });
    }
    
    // Check if the response contains tool calls
    if (response.tool_calls && response.tool_calls.length > 0) {
      // Execute the tool calls
      const toolResults = await Promise.all(
        response.tool_calls.map(async (toolCall) => {
          if (toolCall.name === 'googlePlacesApi') {
            return await googlePlacesApiTool.invoke(toolCall.args);
          }
          return 'Sorry, I could not find the information you are looking for.';
        })
      );
      
      // Check if any tool result contains restaurant data
      const restaurantData = toolResults.find(result => 
        typeof result === 'object' && result !== null && 'restaurants' in result
      );
      
      if (restaurantData && typeof restaurantData === 'object' && 'restaurants' in restaurantData) {
        //console.log('Restaurant data found:', restaurantData);
        //console.log('Restaurants array:', (restaurantData as any).restaurants);
        return {
          text: `Found ${(restaurantData as any).count || 0} restaurants near your location.`,
          restaurants: (restaurantData as any).restaurants
        };
      }
      
      // Return the tool results as text
      return { text: toolResults.join('\n') };
    }
    
    // Return regular text content
    const content = typeof response.content === 'string' 
      ? response.content 
      : Array.isArray(response.content) 
        ? response.content.map((c: any) => (typeof c === 'string' ? c : c?.text ?? '')).join('')
        : '';
    return { text: content || 'I could not generate a response.' };
  }