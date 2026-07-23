const { createClient }  = require('redis')

const redisClient = createClient({
    username: 'default',
    password: 'vUU9ldEAMpjwDt87ZbXFj06eRtpdwo70',
    socket: {
        host: 'cadent-plate-cordial-31709.db.redis.io',
        port: 12857
    }
})

module.exports = redisClient