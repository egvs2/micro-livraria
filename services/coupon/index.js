const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const packageDefinition = protoLoader.loadSync('proto/coupon.proto', {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
});

const couponProto = grpc.loadPackageDefinition(packageDefinition);

const coupons = {
    DESC10: 0.1,
    DESC20: 0.2,
    BLACK50: 0.5,
};

const server = new grpc.Server();

server.addService(couponProto.CouponService.service, {
    GetDiscount: (payload, callback) => {
        const code = (payload.request.code || '').toUpperCase();
        const discount = coupons[code] || 0;

        callback(null, {
            code,
            discount,
            valid: discount > 0,
        });
    },
});

server.bindAsync('127.0.0.1:3003', grpc.ServerCredentials.createInsecure(), () => {
    console.log('Coupon Service running at http://127.0.0.1:3003');
    server.start();
});