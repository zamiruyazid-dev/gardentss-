import AfricasTalking from 'africastalking';

const africastalking = AfricasTalking({
    apiKey: 'atsk_6340e10b98a3cbbd76fb351f39e781746aef907379376ac6ddc92eba22a4e8bd17909539',
    username: 'reponse'
});

const sms = africastalking.SMS;

async function testSend() {
    try {
        console.log('🔍 Checking account and sending SMS...\n');
        
        // Try sending without enqueue for immediate delivery
        const result = await sms.send({
            to: ['+250788368849', '+250795299211', '+250786795675', '+250793107700', '+250788450496', '+250789800326'],
            message: 'Mwaramutse,\n\nUmwana wanyu yakuweho amanota 5 kuri conduct kubera gutinda kubyuka. Conduct score yagabanutse.\n\nMusabwa kuza ku ishuri kugira ngo tuganire ku myitwarire y\'umwana mufatanyije kurera.\n\nMurakoze,\nGarden TVET School'
        });
        
        console.log('✅ API Response:');
        console.log(JSON.stringify(result, null, 2));
        
        console.log('\n📊 Summary:');
        console.log('Total:', result.SMSMessageData.Message);
        
        result.SMSMessageData.Recipients.forEach((recipient, index) => {
            console.log(`\n${index + 1}. ${recipient.number}`);
            console.log(`   Status: ${recipient.status} (Code: ${recipient.statusCode})`);
            console.log(`   Cost: ${recipient.cost}`);
            console.log(`   Message ID: ${recipient.messageId}`);
        });
        
        console.log('\n⚠️  IMPORTANT:');
        console.log('If status shows "Success" but SMS not received:');
        console.log('1. Account is in SANDBOX mode (test only)');
        console.log('2. Go to: https://account.africastalking.com/');
        console.log('3. Switch to PRODUCTION mode');
        console.log('4. Your balance: 2000 RWF is ready to use');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Full error:', error);
    }
}

testSend();
