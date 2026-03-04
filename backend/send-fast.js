import AfricasTalking from 'africastalking';

const africastalking = AfricasTalking({
    apiKey: 'atsk_6340e10b98a3cbbd76fb351f39e781746aef907379376ac6ddc92eba22a4e8bd17909539',
    username: 'reponse'
});

const sms = africastalking.SMS;

async function sendFightingSMS() {
    try {
        const result = await sms.send({
            to: ['+250784484638'],
            message: 'Mama ndagukunda ubonyeko nahatwitse ariko nakubwiyeko uzanzanira igihembo nizereke wazanye agatubutse nushake wirakaze gusa ndagusezeranyako umunsi umwe uzabona ibyanyabyo ndakeka wumviseko hari app tugiye kugurisha hotel iza muzambere mugihugu yitwa eastgates kandi turi group yabantu batandatu ariko group niyange ningewe uyiyoboye ningewe wayishinze ndagusezeranyako nubwo nkuvuna nzakugeza kure birenze inzozi zawe ndagukunda',
            enqueue: true
        });
        
        console.log('✅ SMS SENT!');
        console.log('Response:', JSON.stringify(result, null, 2));
        
        result.SMSMessageData.Recipients.forEach(recipient => {
            console.log(`\n📱 ${recipient.number}: ${recipient.status}`);
            console.log(`💰 Cost: ${recipient.cost}`);
        });
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

sendFightingSMS();
