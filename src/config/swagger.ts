import swaggerJSDoc from 'swagger-jsdoc';

const options: swaggerJSDoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Angler API',
            version: '1.0.0',
            description: 'REST API for managing anglers, fishing sessions, and catches',
        },
        servers: [
            {
                url: "/api/v1",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                },
            },
        },
        security: [{ bearerAuth: [] }], // every route needs a token unless it says otherwise
    },
    apis: ['./src/controllers/*.ts', './src/models/*.ts']
};

export const swaggerSpec = swaggerJSDoc(options);