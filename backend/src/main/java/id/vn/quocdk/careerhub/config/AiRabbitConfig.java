package id.vn.quocdk.careerhub.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AiRabbitConfig {

    public static final String COMMAND_EXCHANGE = "careerhub.ai.commands";
    public static final String CV_ROUTING_KEY = "cv.parse";
    public static final String JD_ROUTING_KEY = "jd.parse";
    public static final String SCORE_ROUTING_KEY = "application.score";
    public static final String CV_COMMAND_QUEUE = "careerhub.ai.cv.parse";
    public static final String JD_COMMAND_QUEUE = "careerhub.ai.jd.parse";
    public static final String SCORE_COMMAND_QUEUE = "careerhub.ai.application.score";
    public static final String RESULT_EXCHANGE = "careerhub.ai.results";
    public static final String CV_RESULT_ROUTING_KEY = "cv.result";
    public static final String JD_RESULT_ROUTING_KEY = "jd.result";
    public static final String SCORE_RESULT_ROUTING_KEY = "application.score.result";
    public static final String CV_RESULT_QUEUE = "careerhub.java.cv.results";
    public static final String JD_RESULT_QUEUE = "careerhub.java.jd.results";
    public static final String SCORE_RESULT_QUEUE = "careerhub.java.application.score.results";
    public static final String RESULT_DLX = "careerhub.ai.java.dlx";
    public static final String CV_RESULT_DLQ = "careerhub.java.cv.results.dlq";
    public static final String JD_RESULT_DLQ = "careerhub.java.jd.results.dlq";
    public static final String SCORE_RESULT_DLQ = "careerhub.java.application.score.results.dlq";

    @Bean
    DirectExchange aiCommandExchange() {
        return new DirectExchange(COMMAND_EXCHANGE, true, false);
    }

    @Bean
    Queue cvCommandQueue() {
        return QueueBuilder.durable(CV_COMMAND_QUEUE).build();
    }

    @Bean
    Queue jdCommandQueue() {
        return QueueBuilder.durable(JD_COMMAND_QUEUE).build();
    }

    @Bean
    Queue scoreCommandQueue() {
        return QueueBuilder.durable(SCORE_COMMAND_QUEUE).build();
    }

    @Bean
    Binding cvCommandBinding(
            @Qualifier("cvCommandQueue") Queue queue,
            @Qualifier("aiCommandExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(CV_ROUTING_KEY);
    }

    @Bean
    Binding jdCommandBinding(
            @Qualifier("jdCommandQueue") Queue queue,
            @Qualifier("aiCommandExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(JD_ROUTING_KEY);
    }

    @Bean
    Binding scoreCommandBinding(
            @Qualifier("scoreCommandQueue") Queue queue,
            @Qualifier("aiCommandExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(SCORE_ROUTING_KEY);
    }

    @Bean
    DirectExchange aiResultExchange() {
        return new DirectExchange(RESULT_EXCHANGE, true, false);
    }

    @Bean
    DirectExchange aiResultDeadLetterExchange() {
        return new DirectExchange(RESULT_DLX, true, false);
    }

    @Bean
    Queue cvResultQueue() {
        return QueueBuilder.durable(CV_RESULT_QUEUE)
                .deadLetterExchange(RESULT_DLX)
                .deadLetterRoutingKey("cv.result.dlq")
                .build();
    }

    @Bean
    Queue jdResultQueue() {
        return QueueBuilder.durable(JD_RESULT_QUEUE)
                .deadLetterExchange(RESULT_DLX)
                .deadLetterRoutingKey("jd.result.dlq")
                .build();
    }

    @Bean
    Queue scoreResultQueue() {
        return QueueBuilder.durable(SCORE_RESULT_QUEUE)
                .deadLetterExchange(RESULT_DLX)
                .deadLetterRoutingKey("application.score.result.dlq")
                .build();
    }

    @Bean
    Queue cvResultDlq() {
        return QueueBuilder.durable(CV_RESULT_DLQ).build();
    }

    @Bean
    Queue jdResultDlq() {
        return QueueBuilder.durable(JD_RESULT_DLQ).build();
    }

    @Bean
    Queue scoreResultDlq() {
        return QueueBuilder.durable(SCORE_RESULT_DLQ).build();
    }

    @Bean
    Binding cvResultBinding(
            @Qualifier("cvResultQueue") Queue queue,
            @Qualifier("aiResultExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(CV_RESULT_ROUTING_KEY);
    }

    @Bean
    Binding jdResultBinding(
            @Qualifier("jdResultQueue") Queue queue,
            @Qualifier("aiResultExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(JD_RESULT_ROUTING_KEY);
    }

    @Bean
    Binding scoreResultBinding(
            @Qualifier("scoreResultQueue") Queue queue,
            @Qualifier("aiResultExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(SCORE_RESULT_ROUTING_KEY);
    }

    @Bean
    Binding cvResultDlqBinding(
            @Qualifier("cvResultDlq") Queue queue,
            @Qualifier("aiResultDeadLetterExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with("cv.result.dlq");
    }

    @Bean
    Binding jdResultDlqBinding(
            @Qualifier("jdResultDlq") Queue queue,
            @Qualifier("aiResultDeadLetterExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with("jd.result.dlq");
    }

    @Bean
    Binding scoreResultDlqBinding(
            @Qualifier("scoreResultDlq") Queue queue,
            @Qualifier("aiResultDeadLetterExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with("application.score.result.dlq");
    }
}
