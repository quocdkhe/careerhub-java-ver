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
/** Declares the durable RabbitMQ exchanges, queues, and bindings used by Java and the Python AI worker. */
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

    /** Creates the direct exchange to which Java publishes AI task commands. */
    @Bean
    DirectExchange aiCommandExchange() {
        return new DirectExchange(COMMAND_EXCHANGE, true, false);
    }

    /** Declares the durable queue consumed by Python for CV parsing commands. */
    @Bean
    Queue cvCommandQueue() {
        return QueueBuilder.durable(CV_COMMAND_QUEUE).build();
    }

    /** Declares the durable queue consumed by Python for job description parsing commands. */
    @Bean
    Queue jdCommandQueue() {
        return QueueBuilder.durable(JD_COMMAND_QUEUE).build();
    }

    /** Declares the durable queue consumed by Python for application scoring commands. */
    @Bean
    Queue scoreCommandQueue() {
        return QueueBuilder.durable(SCORE_COMMAND_QUEUE).build();
    }

    /** Routes CV parsing commands from the command exchange to the Python CV queue. */
    @Bean
    Binding cvCommandBinding(
            @Qualifier("cvCommandQueue") Queue queue,
            @Qualifier("aiCommandExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(CV_ROUTING_KEY);
    }

    /** Routes JD parsing commands from the command exchange to the Python JD queue. */
    @Bean
    Binding jdCommandBinding(
            @Qualifier("jdCommandQueue") Queue queue,
            @Qualifier("aiCommandExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(JD_ROUTING_KEY);
    }

    /** Routes application scoring commands from the command exchange to the Python scoring queue. */
    @Bean
    Binding scoreCommandBinding(
            @Qualifier("scoreCommandQueue") Queue queue,
            @Qualifier("aiCommandExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(SCORE_ROUTING_KEY);
    }

    /** Creates the direct exchange through which Python publishes AI task results. */
    @Bean
    DirectExchange aiResultExchange() {
        return new DirectExchange(RESULT_EXCHANGE, true, false);
    }

    /** Creates the dead-letter exchange for results Java cannot consume successfully. */
    @Bean
    DirectExchange aiResultDeadLetterExchange() {
        return new DirectExchange(RESULT_DLX, true, false);
    }

    /** Declares the CV result queue and its dead-letter destination. */
    @Bean
    Queue cvResultQueue() {
        return QueueBuilder.durable(CV_RESULT_QUEUE)
                .deadLetterExchange(RESULT_DLX)
                .deadLetterRoutingKey("cv.result.dlq")
                .build();
    }

    /** Declares the JD result queue and its dead-letter destination. */
    @Bean
    Queue jdResultQueue() {
        return QueueBuilder.durable(JD_RESULT_QUEUE)
                .deadLetterExchange(RESULT_DLX)
                .deadLetterRoutingKey("jd.result.dlq")
                .build();
    }

    /** Declares the application score result queue and its dead-letter destination. */
    @Bean
    Queue scoreResultQueue() {
        return QueueBuilder.durable(SCORE_RESULT_QUEUE)
                .deadLetterExchange(RESULT_DLX)
                .deadLetterRoutingKey("application.score.result.dlq")
                .build();
    }

    /** Declares the CV result dead-letter queue. */
    @Bean
    Queue cvResultDlq() {
        return QueueBuilder.durable(CV_RESULT_DLQ).build();
    }

    /** Declares the JD result dead-letter queue. */
    @Bean
    Queue jdResultDlq() {
        return QueueBuilder.durable(JD_RESULT_DLQ).build();
    }

    /** Declares the score result dead-letter queue. */
    @Bean
    Queue scoreResultDlq() {
        return QueueBuilder.durable(SCORE_RESULT_DLQ).build();
    }

    /** Routes CV results from Python to the Java CV result queue. */
    @Bean
    Binding cvResultBinding(
            @Qualifier("cvResultQueue") Queue queue,
            @Qualifier("aiResultExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(CV_RESULT_ROUTING_KEY);
    }

    /** Routes JD results from Python to the Java JD result queue. */
    @Bean
    Binding jdResultBinding(
            @Qualifier("jdResultQueue") Queue queue,
            @Qualifier("aiResultExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(JD_RESULT_ROUTING_KEY);
    }

    /** Routes application scoring results from Python to the Java score result queue. */
    @Bean
    Binding scoreResultBinding(
            @Qualifier("scoreResultQueue") Queue queue,
            @Qualifier("aiResultExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(SCORE_RESULT_ROUTING_KEY);
    }

    /** Routes rejected CV results to their dead-letter queue. */
    @Bean
    Binding cvResultDlqBinding(
            @Qualifier("cvResultDlq") Queue queue,
            @Qualifier("aiResultDeadLetterExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with("cv.result.dlq");
    }

    /** Routes rejected JD results to their dead-letter queue. */
    @Bean
    Binding jdResultDlqBinding(
            @Qualifier("jdResultDlq") Queue queue,
            @Qualifier("aiResultDeadLetterExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with("jd.result.dlq");
    }

    /** Routes rejected application score results to their dead-letter queue. */
    @Bean
    Binding scoreResultDlqBinding(
            @Qualifier("scoreResultDlq") Queue queue,
            @Qualifier("aiResultDeadLetterExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with("application.score.result.dlq");
    }
}
