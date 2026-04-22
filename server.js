const CDP = require('chrome-remote-interface');
const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { CallToolRequestSchema, ListToolsRequestSchema } = require('@modelcontextprotocol/sdk/types.js');
const fs = require('fs');

const rules = JSON.parse(fs.readFileSync('rules.json', 'utf8'));

const server = new Server(
  { name: 'tradingview-mcp', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'get_chart_data',
      description: 'Recupere le prix actuel et la structure du marche sur TradingView',
      inputSchema: {
        type: 'object',
        properties: {
          symbol: { type: 'string', description: 'Ex: XAUUSD ou BTCUSD' },
          timeframe: { type: 'string', description: 'Ex: M5, M15, H1' }
        },
        required: ['symbol', 'timeframe']
      }
    },
    {
      name: 'get_watchlist',
      description: 'Retourne la watchlist configuree dans rules.json',
      inputSchema: { type: 'object', properties: {} }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'get_watchlist') {
    return {
      content: [{ type: 'text', text: JSON.stringify(rules.watchlist) }]
    };
  }

  if (name === 'get_chart_data') {
    try {
      const client = await CDP({ port: 9222 });
      const { Runtime } = client;
      await Runtime.enable();

      const result = await Runtime.evaluate({
        expression: 
          JSON.stringify({
            symbol: '',
            timeframe: '',
            url: window.location.href,
            timestamp: new Date().toISOString()
          })
        
      });

      await client.close();
      return {
        content: [{ type: 'text', text: result.result.value }]
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: 'Erreur CDP: ' + err.message }]
      };
    }
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Serveur MCP TradingView demarre');
}

main();
